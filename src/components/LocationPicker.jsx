import { useEffect, useMemo, useState } from "react";
import { FiMapPin, FiNavigation } from "react-icons/fi";
import { useLocationPreference } from "../hooks/useLocationPreference";

const relation = (value) => typeof value === "object" ? value?._id : value;

export default function LocationPicker({ address = "", onAddressChange, requireAddress = false, confirmLabel = "Use this pincode", onConfirmed, hideDetection = false }) {
  const location = useLocationPreference();
  const { ensureCatalog } = location;
  const [selection, setSelection] = useState({ stateId: "", cityId: "", areaId: "", pincodeId: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { ensureCatalog().catch(() => {}); }, [ensureCatalog]);

  const permissionDenied = /location permission (?:is required|is blocked)/i.test(location.locationError || "");
  const cities = useMemo(() => location.cities.filter((item) => relation(item.stateId) === selection.stateId), [location.cities, selection.stateId]);
  const pincodes = useMemo(() => Array.from(new Map(location.pincodes.filter((item) => relation(item.stateId) === selection.stateId && relation(item.cityId) === selection.cityId && item.isActive !== false && item.serviceAvailable !== false).map((item) => [item.code, item])).values()), [location.pincodes, selection.cityId, selection.stateId]);

  const apply = async () => {
    if (requireAddress && !address.trim()) {
      setError("Enter your service address.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await location.selectManualLocation(selection);
      onConfirmed?.();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  return <section className="location-picker">
    {!hideDetection ? <><div className="location-picker-head"><FiMapPin/><div><strong>Choose your service location</strong><p>Select an active city pincode to check service availability.</p></div></div><button className="gps-button" disabled={location.loadingLocation} onClick={location.refreshLocation} type="button"><FiNavigation/>{location.loadingLocation ? "Detecting location…" : "Detect location & pincode"}</button>{permissionDenied ? <div className="location-permission-help" role="alert"><strong>Allow location to detect your area automatically.</strong><span>Open browser site settings, set Location to Allow, then tap Try again.</span><button type="button" disabled={location.loadingLocation} onClick={location.refreshLocation}><FiNavigation/>Try again</button></div> : null}</> : null}
    <div className="location-selects">
      <select value={selection.stateId} onChange={(event) => setSelection({ stateId: event.target.value, cityId: "", areaId: "", pincodeId: "" })}><option value="">Select state</option>{location.states.map((item) => <option value={item._id} key={item._id}>{item.name}</option>)}</select>
      <select value={selection.cityId} disabled={!selection.stateId} onChange={(event) => setSelection((value) => ({ ...value, cityId: event.target.value, areaId: "", pincodeId: "" }))}><option value="">Select city</option>{cities.map((item) => <option value={item._id} key={item._id}>{item.name}</option>)}</select>
      <select value={selection.pincodeId} disabled={!selection.cityId} onChange={(event) => setSelection((value) => ({ ...value, pincodeId: event.target.value, areaId: "" }))}><option value="">Select active pincode</option>{pincodes.map((item) => <option value={item._id} key={item._id}>{item.code}</option>)}</select>
      {!requireAddress ? <button type="button" disabled={!selection.pincodeId || busy} onClick={apply}>{busy ? <span className="location-confirm-loading" aria-label="Confirming address"><i/><i/><i/></span> : confirmLabel}</button> : null}
    </div>
    {requireAddress ? <label className="location-address-field"><span>House/flat, building, street and landmark</span><textarea placeholder="Flat 204, Shree Residency, near Central Park, Mansarovar" value={address} onChange={(event) => onAddressChange?.(event.target.value)} required/></label> : null}
    {requireAddress ? <button className="location-confirm-button" type="button" disabled={!selection.pincodeId || busy} onClick={apply}>{busy ? <span className="location-confirm-loading" aria-label="Confirming address"><i/><i/><i/></span> : confirmLabel}</button> : null}
    {selection.cityId && !pincodes.length ? <p className="field-error">No active service pincodes are configured for this city.</p> : null}
    {error ? <p className="field-error">{error}</p> : null}
  </section>;
}
