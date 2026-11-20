import { useEffect, useMemo, useState } from "react";
import { FiMapPin, FiNavigation } from "react-icons/fi";
import { useLocationPreference } from "../hooks/useLocationPreference";

const relation = (value) => typeof value === "object" ? value?._id : value;

export default function LocationPicker({ address = "", onAddressChange, requireAddress = false, confirmLabel = "Use this pincode", onConfirmed, hideDetection = false }) {
  const location = useLocationPreference();
  const { ensureCatalog } = location;
  const [selection, setSelection] = useState({ stateId: "", cityId: "", areaId: "", pincode: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { ensureCatalog().catch(() => {}); }, [ensureCatalog]);

  const permissionDenied = /location permission (?:is required|is blocked)/i.test(location.locationError || "");
  const cities = useMemo(() => location.cities.filter((item) => relation(item.stateId) === selection.stateId), [location.cities, selection.stateId]);
  const areas = useMemo(() => location.areas.filter((item) => relation(item.cityId) === selection.cityId), [location.areas, selection.cityId]);

  const apply = async () => {
    if (requireAddress && !address.trim()) {
      setError("Enter your service address.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (!selection.areaId) throw new Error("Select your exact area so we do not choose a different locality.");
      if (!/^\d{6}$/.test(selection.pincode)) throw new Error("Enter a valid six-digit pincode.");
      await location.selectManualLocation({ ...selection, address });
      onConfirmed?.();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  return <section className="location-picker">
    {!hideDetection ? <><div className="location-picker-head"><FiMapPin/><div><strong>Choose your service location</strong><p>Select your city, area and pincode for the service address.</p></div></div><button className="gps-button" disabled={location.loadingLocation} onClick={location.refreshLocation} type="button"><FiNavigation/>{location.loadingLocation ? "Detecting location…" : "Detect location"}</button>{permissionDenied ? <div className="location-permission-help" role="alert"><strong>Location permission is blocked.</strong><span>You can continue by entering your address manually.</span></div> : null}</> : null}
    <div className="location-selects">
      <select aria-label="State" value={selection.stateId} onChange={(event) => setSelection({ stateId: event.target.value, cityId: "", areaId: "", pincode: "" })}><option value="">Select state</option>{location.states.map((item) => <option value={item._id} key={item._id}>{item.name}</option>)}</select>
      <select aria-label="City" value={selection.cityId} disabled={!selection.stateId} onChange={(event) => setSelection((value) => ({ ...value, cityId: event.target.value, areaId: "", pincode: "" }))}><option value="">Select city</option>{cities.map((item) => <option value={item._id} key={item._id}>{item.name}</option>)}</select>
      <select aria-label="Area or locality" value={selection.areaId} disabled={!selection.cityId} onChange={(event) => setSelection((value) => ({ ...value, areaId: event.target.value }))}><option value="">Select area/locality</option>{areas.map((item) => <option value={item._id} key={item._id}>{item.name}</option>)}</select>
      <input aria-label="Six-digit pincode" inputMode="numeric" autoComplete="postal-code" maxLength={6} placeholder="Pincode" value={selection.pincode} onChange={(event) => setSelection((value) => ({ ...value, pincode: event.target.value.replace(/\D/g, "").slice(0, 6) }))} />
      {!requireAddress ? <button type="button" disabled={!selection.cityId || !selection.areaId || !/^\d{6}$/.test(selection.pincode) || busy} onClick={apply}>{busy ? <span className="location-confirm-loading" aria-label="Confirming address"><i/><i/><i/></span> : confirmLabel}</button> : null}
    </div>
    {requireAddress ? <label className="location-address-field"><span>House/flat, building, street and landmark</span><textarea placeholder="Flat 204, Shree Residency, near Central Park, Mansarovar" value={address} onChange={(event) => onAddressChange?.(event.target.value)} required/></label> : null}
    {requireAddress ? <button className="location-confirm-button" type="button" disabled={!selection.cityId || !selection.areaId || !/^\d{6}$/.test(selection.pincode) || busy} onClick={apply}>{busy ? <span className="location-confirm-loading" aria-label="Confirming address"><i/><i/><i/></span> : confirmLabel}</button> : null}
    {error ? <p className="field-error">{error}</p> : null}
  </section>;
}
