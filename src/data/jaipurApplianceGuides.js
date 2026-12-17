import { setupLinks } from "./setupLinks.js";
// Topic labels and symptom keys define the published slugs.
const topics = [
  ['Washing Machine Repair', 'Doorstep Repair and Service', 'washer', 'water-left-in-drum', 'Water left in the drum', 'Note whether the washer stops before spinning or drains only partway. Record the programme and any error on the display.', 'Look for a visible kink in the outlet hose without pulling the machine. Leave the filter closed if there is standing hot water.', 'Ask the technician to distinguish a blocked outlet from a pump or control fault before quoting parts.', 'Should I run another cycle to clear standing water?', 'Avoid repeated cycles when the drum will not empty. Follow the model manual for safe draining or wait for a technician.'],
  ['Fridge Repair', 'Doorstep Repair and Service', 'fridge', 'door-not-sealing', 'Fridge door seal inspection', 'Look for condensation near a particular corner and note whether the door springs open after closing.', 'Move any bottles or drawers blocking the door. Compare the visible gasket along all four edges without removing it.', 'Ask whether alignment, a damaged gasket or another problem is preventing the door from sealing.', 'Does a door that will not close always need a new gasket?', 'A shelf obstruction or hinge misalignment can produce similar symptoms. Ask for an inspection before ordering a gasket.'],
  ['Microwave Oven Repair', 'Doorstep Repair and Service', 'microwave', 'turntable-stopped', 'Microwave turntable troubleshooting', 'Write down whether the plate stopped rotating during a specific programme and whether it was recently removed for cleaning.', 'With the unit off and cool, check the manual for the correct seating of the removable plate and roller ring.', 'Ask whether the model has a turntable-off setting and what the visit covers if the drive needs inspection.', 'Can I test it empty after putting the plate back?', 'Follow the model instructions for testing and avoid running the microwave empty. Keep it off if the tray binds or you notice sparks.'],
  ['Geyser Repair', 'Doorstep Repair and Service', 'geyser', 'repeated-power-trips', 'Geyser trips when heating', 'Record whether the breaker trips immediately or several minutes into the heating cycle. Mention any recent electrical or plumbing work.', 'Leave the heater off and avoid resetting a breaker that keeps tripping. Keep clear of any water near electrical fittings.', 'Ask whether the inspection includes the supply circuit or whether a separate electrician should check it.', 'Does fitting a larger breaker fix a geyser that trips?', 'An electrician needs to identify the cause and check circuit suitability. Changing the breaker rating without that assessment can create a hazard.'],
  ['RO Service', 'Doorstep Repair and Maintenance', 'ro', 'filter-service-record', 'RO maintenance and filter records', 'Find the exact model and last invoice. Record which stages were changed, when and whether the incoming water source has changed.', 'Look for a filter reminder or exterior leak and note whether the unit has a storage tank. Keep filters sealed until service.', 'Ask for a written list of stages replaced, component specifications and the first-use flushing instructions for your model.', 'Should every filter be replaced at each visit?', 'Intervals depend on the model, incoming water and usage. Ask which stages are due and why before approving the quote.'],
  ['Washing Machine Service', 'Book Expert Technicians', 'washer', 'detergent-residue', 'Washer detergent drawer and residue', 'Note if residue appears in the dispenser, on clothes or around the accessible door seal. Record the detergent type and amount.', 'Check the manual for a removable dispenser and cleaning instructions. Empty pockets and clear the area around the washer before the visit.', 'Ask whether the appointment includes dispenser care and an empty maintenance cycle supported by your model.', 'Should I add vinegar for a cleaning cycle?', 'Use a maintenance product and cycle approved for your exact washer. Ask the technician if the manual is unclear.'],
  ['Refrigerator Repair', 'Affordable Doorstep Service', 'fridge', 'uneven-compartment-cooling', 'Uneven cooling and repair estimates', 'Take separate temperature readings for the fridge and freezer and note when the difference began.', 'Record whether the refrigerator is overfilled or vents are obstructed. Arrange alternate cold storage for perishables if cooling has failed.', 'Request a written comparison of inspection, parts, labour and any follow-up charges before authorising a major repair.', 'Can a cold freezer coexist with a warm fridge?', 'Yes. The readings in each compartment help the technician isolate the problem. The exact cause depends on the refrigerator design.'],
  ['Microwave Repair', 'Expert Repair Technicians', 'microwave', 'unresponsive-keypad', 'Unresponsive microwave keypad', 'Record which buttons respond, whether the display lights and whether the fault started after cleaning or a power interruption.', 'Check the manual for control lock and note any lock symbol. Leave the appliance off if it starts unexpectedly or sparks.', 'Ask what diagnosis covers if the keypad, control or latch needs testing and what checks are performed after repair.', 'Should I force a stuck button?', 'Leave the controls in their current state and describe the affected keys. Force or liquid cleaners can worsen a keypad problem.'],
  ['Geyser Service', 'Book Online Repair Service', 'geyser', 'hot-water-runs-out', 'Hot water runs out too quickly', 'Record whether a fully heated tank runs cold earlier than usual and whether more than one outlet is being used.', 'Write down the model, capacity, time allowed for heating and the type of mixer or tap. Use only normal external controls.', 'Ask how the technician will distinguish changes in usage or a mixer issue from a heating fault.', 'Does a short shower always point to a failed element?', 'Tank size, the amount of cold water mixed in and concurrent outlet use can all affect the time hot water lasts.'],
  ['RO Repair', 'Expert Water Purifier Service', 'ro', 'low-tap-flow', 'Slow flow at the RO tap', 'Note whether the flow starts strong and fades, stays weak from the beginning, or returns after the tank has had time to refill.', 'Check the exterior for leaks and record recent water outages or changes in supply. Avoid opening pressurised housings.', 'Ask what measurements support the proposed repair and whether a post-service flow and leak test is included.', 'Does slow flow prove the membrane has failed?', 'The symptom can also involve feed pressure, filters or tank behaviour. Testing gives a better basis for deciding which parts need replacement.'],
  ['Samsung Washing Machine Repair', 'Doorstep Service', 'washer', 'error-code-visit', 'Samsung washer error-code booking', 'Photograph the display and exact model label. Include the programme and the point in the cycle where the message appears.', 'Look up the code in the manual for that model and note any safe troubleshooting you have already tried.', 'Check Samsung warranty coverage before booking an independent visit. Ask whether the technician can diagnose your exact model.', 'Are Samsung error codes identical on every model?', 'Use the documentation for the full model number. Similar-looking messages can have different meanings across appliance ranges.'],
  ['LG Refrigerator Repair', 'Expert Repair Service', 'fridge', 'clicking-noise', 'LG refrigerator clicking sounds', 'Record where the sound comes from, how often it repeats and whether either compartment is becoming warmer.', 'Capture a short recording from outside the cabinet. Make a note if the appliance was recently moved or restarted.', 'Check LG warranty terms on the exact model before approving independent work, especially when a sealed-system repair is proposed.', 'Is an intermittent click enough to diagnose an LG compressor?', 'Record the temperature trend and sound together. A technician needs additional checks before identifying a compressor fault.'],
  ['IFB Microwave Repair', 'Doorstep Service', 'microwave', 'convection-mode-fault', 'IFB convection mode problems', 'Write down whether the issue shows up only during convection preheat or affects microwave and grill modes too.', 'Check the exact model manual for the programme and accessories you used. Stop operating the unit if you see arcing or door damage.', 'Ask whether the assessment can reproduce the mode-specific problem and confirm IFB warranty options before independent service.', 'Can I use the same rack in every mode?', 'Use only the accessories your model manual approves for the selected programme. Accessories permitted for convection may have different rules in microwave mode.'],
  ['Electric Geyser Service', 'Repair and Installation', 'geyser', 'replacement-site-readiness', 'Electric geyser replacement and site readiness', 'Photograph the proposed site, model plate and visible inlet and outlet arrangements. Include tank capacity and any building access restrictions.', 'Arrange landlord approval where needed and clear the installation space. Have a qualified installer assess the wall, water and electrical requirements.', 'Request separate lines for removing the old heater, mounting the new unit, materials, commissioning and disposal if needed.', 'Can an installer reuse the previous mount and fittings?', 'Ask the installer to check them against the new model instructions and site conditions before including reuse in the quote.'],
  ['Kent RO Service', 'Repair and Maintenance', 'ro', 'filter-alarm-checklist', 'Kent purifier filter and alarm checklist', 'Record the exact model and whether the sound or light is continuous, intermittent or linked to dispensing.', 'Use the model documentation to identify the indicator and find your previous service record. Avoid drinking from the unit if water safety is in doubt.', 'Confirm the filter part numbers, compatibility and warranty options before approving service from an independent provider.', 'Can an alarm be reset without changing a filter?', 'Ask what triggered the indicator and follow the model-specific instructions. Keep a service record of any actual maintenance performed.'],
  ['Kitchen Chimney Repair', 'Doorstep Repair and Service', 'chimney', 'fan-noise', 'Kitchen chimney fan noise', 'Note whether the sound appears at one speed, every speed or only during startup. Record any drop in suction.', 'Let the unit cool and use only external controls and removable pieces identified by the manual. Leave electrical covers closed.', 'Ask the technician to distinguish loose external fittings, grease accumulation and fan problems before approving parts.', 'Should I keep using a chimney that rattles?', 'If a new rattle is accompanied by a burning smell, unusual vibration or electrical symptoms, stop use and have it inspected.'],
  ['Kitchen Chimney Service', 'Cleaning and Maintenance', 'chimney', 'baffle-filter-care', 'Baffle filter cleaning and maintenance', 'Identify whether the chimney has removable baffle, mesh or other filters, and whether it vents outdoors or recirculates.', 'Check the manual for filter removal and cleaning instructions. Photograph any greasy areas so the provider can quote the relevant work.', 'Confirm whether the plan includes filters, oil collector, accessible surfaces and internal cleaning as separate items.', 'Does auto-clean handle every maintenance task?', 'Check what the feature covers in the model manual. Filters and oil collectors can still need separate attention.'],
  ['Kitchen Chimney Installation', 'Expert Installation Service', 'chimney', 'duct-and-mounting-checklist', 'Kitchen chimney duct and mounting checklist', 'Photograph the hob, wall, cabinets and proposed outlet. Share the chimney model and any society restrictions before the appointment.', 'Have the installer check the specified clearance, approved duct dimensions and permitted exhaust route for your model and site.', 'Request separate prices for labour, duct materials, drilling, removal of an old unit and finishing work where applicable.', 'Is there a universal mounting height for chimneys?', 'Consult the instructions for the chimney and hob together. A qualified installer can check the site against both sets of requirements.'],
  ['Kitchen Chimney Repair and Cleaning', 'Book Online', 'chimney', 'grease-and-weak-suction', 'Grease buildup and weak suction', 'Describe when extraction became weaker and whether smoke lingers on all settings. Note any recent cabinet or duct changes.', 'Check the model manual for accessible grease collectors and filters. Leave duct dismantling and electrical diagnosis to the technician.', 'Ask if cleaning and fault diagnosis are both available and request separate scope and pricing for each.', 'Will deep cleaning restore suction every time?', 'Extraction can also be affected by a blocked duct, fan fault or the exhaust arrangement. Ask for an airflow check if weakness persists.'],
  ['Best Kitchen Chimney Service', 'Affordable Doorstep Service', 'chimney', 'compare-service-quotes', 'Comparing chimney service quotes', 'List the model, type of chimney and the outcome you want. If comparing two quotes, give both providers the same access and appliance details.', 'Ask which items are included in filter cleaning, deep service and fault diagnosis. Confirm charges for high or difficult access before booking.', 'Compare the total scope, visit fee, parts terms, follow-up support and a demonstration after service.', 'What should I compare besides the advertised price?', 'Compare included work, extra labour, parts, exclusions and how the provider handles a repeat problem.'],
];

const categories = { washer: 'washing-machine', fridge: 'refrigerator', microwave: 'microwave', geyser: 'geyser', ro: 'water-purifier', chimney: 'kitchen-chimney' };
const servicePages = {
  washer: ['Washing machine repair in Jaipur', '/services/washing-machine-repair-jaipur'],
  fridge: ['Refrigerator repair in Jaipur', '/services/refrigerator-repair-jaipur'],
  geyser: ['Geyser service and repair in Jaipur', '/services/geyser-service-jaipur'],
  ro: ['RO water purifier service in Jaipur', '/services/ro-service-jaipur'],
  chimney: ['Kitchen chimney service in Jaipur', '/services/chimney-service-jaipur'],
};
const relatedArchive = {
  washer: ['Washing machine maintenance guide', 'washing-machine-maintenance-guide-jaipur'],
  fridge: ['Refrigerator cooling guide', 'refrigerator-not-cooling-guide-jaipur'],
  microwave: ['Microwave heating guide', 'microwave-not-heating-safe-checks-jaipur'],
  geyser: ['Geyser heating guide', 'geyser-not-heating-water-safe-checks-jaipur'],
  ro: ['RO filter replacement guide', 'ro-filter-replacement-service'],
  chimney: ['Kitchen chimney cleaning guide', 'kitchen-chimney-cleaning-service-jaipur'],
};
const references = {
  washer: ['Samsung washer troubleshooting', 'https://www.samsung.com/us/support/troubleshoot/TSG10003486/'],
  fridge: ['FDA guidance on food storage during a power outage', 'https://www.fda.gov/food/buy-store-serve-safe-food/food-and-water-safety-during-power-outages-and-floods'],
  microwave: ['FDA microwave oven safety guidance', 'https://www.fda.gov/radiation-emitting-products/resources-you-radiation-emitting-products/microwave-ovens'],
  geyser: ['A. O. Smith India water-heater FAQ', 'https://www.aosmithindia.com/faq/'],
  ro: ['EPA WaterSense information on point-of-use reverse osmosis systems', 'https://www.epa.gov/watersense/point-use-reverse-osmosis-systems'],
  chimney: ['Croma kitchen chimney installation and care manual', 'https://media.tatacroma.com/Croma%20Assets/Small%20Appliances/Electric%20Chimney/User%20Manual/202604_User%20Manual.pdf'],
};
const slugOf = ([label, , , slug]) => `${label.toLowerCase().replaceAll(' ', '-')}-jaipur-${slug}`;
const brandReferences = {
  'Washing Machine Service': ['Samsung India washing machine maintenance tips', 'https://www.samsung.com/in/support/home-appliances/washing-machine-maintenance-tips/'],
  'Kitchen Chimney Service': ['Faber chimney filter and maintenance FAQs', 'https://faberonline.com/pages/faber-faqs'],
  'LG Refrigerator Repair': ['LG India refrigerator noise guide', 'https://www.lg.com/in/support/product-support/troubleshoot/help-library/cs-CT52006776-20155019578703/'],
  'IFB Microwave Repair': ['IFB convection microwave manuals', 'https://www.ifbappliances.com/support/product-help/product/kitchen-solutions/convection-microwave'],
  'Kent RO Service': ['Kent Supreme model manual', 'https://www.kent.co.in/cdn/shop/files/kent-supreme-111111.pdf?v=12663615008823668741'],
};
const examples = [
  'The drum still contains water after the rinse, and the cycle ends before spinning. Record that sequence for the visit. If you only say the clothes are wet, the technician has less information to distinguish a drainage problem from an incomplete spin.',
  'The lower corner of the door looks damp, but it closes fully after a tall bottle is moved. Tell the technician what changed and whether the condensation returns. If the problem persists, share a photograph of the corner before ordering a replacement seal.',
  'The plate turned before it was washed and now rocks on its support. Share that timing alongside the programme name. If the plate sits correctly and the programme calls for rotation but it still stops, leave the drive assembly for inspection.',
  'A heater works until its heating indicator comes on, then trips the breaker. Write down the time and what else was running. This information gives the electrician more context than a report that the geyser has simply stopped heating.',
  'You moved into a flat and the purifier is working but you cannot find the filter history. Ask for a baseline assessment of the unit and record the stages, part numbers and service date after the visit. That gives the next technician something concrete to work from.',
  'White marks appear on dark clothes after the quick cycle, while a longer programme finishes without them. Bring the detergent label and explain how much you dose. The detergent and programme details help when deciding if routine cleaning or fault diagnosis makes sense.',
  'The fridge compartment warms up but the freezer is still holding temperature. Keep separate readings and timestamps. If a major repair is quoted, compare its total cost and follow-up terms with replacement and warranty options before deciding.',
  'The display works and some keys respond, but Start does nothing even when the door appears closed. Save those details for the visit. The same symptom can involve the controls or the door system, so let the technician test both.',
  'A storage geyser supplies one outlet normally but seems to run cold as soon as a second tap opens. Record both situations and how long the water had to heat. That gives the technician a more reproducible comparison.',
  'After the tank refills, the first glass pours normally and the second is slow. Share that pattern and how long the tank was left to refill. A check at one instant may miss how flow changes during dispensing.',
  'A warning appears during the rinse on a cotton programme but not during the first fill. Photograph the message and note the timing. The model number matters because it identifies the right manual and compatible parts.',
  'The fridge clicks occasionally and still holds its usual temperature. Document any change in frequency or cooling before the appointment. Use the sound recording as context and ask what test supports any proposed part replacement.',
  'A microwave warms food in microwave mode but fails to finish preheating in convection mode. State which accessories were in the oven and when the problem occurred. Keep the exact programme and model handy so the technician can reproduce it safely.',
  'Replacing a small heater with a larger storage unit can change the wall load and clearance. Share the old and new model numbers with the installer before buying fittings. Request a site assessment if the wall type or supply is uncertain.',
  'A purifier starts beeping a few weeks after its last service. Bring the invoice and explain whether the alarm happens when power returns or during regular operation. Ask the technician to check the exact indicator before assuming a filter should be replaced.',
  'A low-speed rattle becomes much louder at higher fan settings. Record a short clip from a safe distance. Let the technician assess the cause and ask for a demonstration across the available speeds after the work.',
  'The baffle filters look greasy but the fan sounds as usual. Compare a filter and exterior clean with the deeper package before booking. If the quotation includes internal degreasing, confirm how the appointment scope and labour charge are described.',
  'A new chimney fits under the cabinet but the exhaust path may need additional ducting. Send a wide photograph showing the cabinet and proposed exit. Confirm who is responsible for drilling, finishing and any building permission before the scheduled visit.',
  'Smoke lingers and the filter is visibly greasy after several months of cooking. Ask the provider to record how the fan performs before cleaning and demonstrate it afterward. If performance is still weak, request the diagnosis and quote as a separate decision.',
  'Two quotes may both say deep clean while one excludes the oil collector and the other includes it. Ask each provider for written scope, access charges and follow-up terms. Compare the total for the same work before accepting a booking.',
];

const bookingDecisions = [
  ['Washer stopped with water in the drum? Record when it fails to drain and learn what a doorstep technician should check before quoting a repair.', 'A drain check is the right starting point when water stays in the drum and the spin never begins. Record the programme and keep the machine stopped while you arrange an inspection.'],
  ['Fridge door will not seal? Check for obstructions, document condensation and compare gasket and hinge inspection options in Jaipur.', 'Check for a shelf or container blocking the door. If the door still fails to close, ask for a hinge and gasket inspection before paying for a replacement seal.'],
  ['Microwave plate stopped turning? Check the roller and programme setting safely and learn what to report before a Jaipur repair visit.', 'A stationary plate may reflect the selected programme or a misaligned roller. With the unit off and cool, use the manual to check the removable parts. Arrange service if the programme requires rotation and the problem persists.'],
  ['Geyser repeatedly trips the breaker? Learn when to keep it off and what details to share with a Jaipur technician or electrician.', 'Keep the geyser off if it repeatedly trips the breaker. Tell the booking team when it trips and ask whether the visit covers the heater, the supply circuit or both.'],
  ['Plan your Jaipur RO service with a filter history, a stage-by-stage parts quote and a model-specific after-service flushing checklist.', 'Book maintenance with the exact model and any previous filter invoice. Ask the technician to identify which stages are due and document the parts actually fitted.'],
  ['Detergent residue on clothes or in the washer drawer? Compare routine maintenance and fault diagnosis before choosing a Jaipur service visit.', 'Choose routine maintenance when the dispenser is dirty and the washer otherwise runs normally. Book fault diagnosis if the dispenser repeatedly fails to empty or the machine shows an error.'],
  ['Fridge warm but freezer cold? Record both temperatures and compare parts, labour and follow-up terms before approving a Jaipur repair.', 'Record the fridge and freezer temperatures separately. Protect perishables if cooling has failed and ask the technician to identify the fault before committing to a major repair.'],
  ['Microwave keypad unresponsive? Record which buttons work and how the display behaves so a Jaipur technician can check the controls and latch.', 'Check the manual for a control-lock setting. If a specific key still fails, record what the display does and ask whether the visit covers the keypad, control board and door latch.'],
  ['Running out of hot water early? Compare tank capacity, heating time and outlet use before booking a Jaipur geyser service.', 'Compare how long hot water lasts when using one outlet versus several. Book a check if it runs cold unusually early even when the tank has had its normal time to heat.'],
  ['RO tap slowing down? Record how flow changes after a refill and ask for a flow and leak test during your Jaipur purifier repair.', 'Tell the technician whether the flow is weak immediately or fades after the first glass. Ask what the pressure and flow checks show before agreeing to replace the membrane.'],
  ['Samsung washer showing an error? Save the exact code and model, check warranty coverage and prepare for a Jaipur doorstep visit.', 'Photograph the complete error code and note the cycle stage. Check the manual and warranty for that exact Samsung washer before choosing an independent repair visit.'],
  ['LG refrigerator clicking? Capture the sound and track cooling in both compartments before agreeing to a Jaipur service quote.', 'A recording and two temperature readings give the technician more to work with than the clicking sound alone. Ask which test supports the quoted repair.'],
  ['IFB microwave fails in convection mode? Record the preheat behaviour and accessories and check model-specific warranty and repair options.', 'If the fault appears only during convection preheat, record the target temperature and what happens before failure. Follow the model manual for accessories and check IFB warranty coverage.'],
  ['Replacing an electric geyser in Jaipur? Check wall, supply and access requirements, and get a quote covering removal and installation.', 'Book a site assessment if the new unit changes the mount, weight or electrical requirements. Ask who supplies fittings and who is responsible for removing the old heater.'],
  ['Kent RO alarm sounding? Identify the model and indicator, then compare filter part numbers and warranty before authorising service.', 'Check the exact Kent model manual for the indicator. Give the technician the previous service invoice and ask them to identify the reason for the alarm before replacing parts.'],
  ['Kitchen chimney rattles at certain speeds? Record the noise safely and book a Jaipur diagnosis before approving fan or motor parts.', 'Record which speed triggers the noise and whether extraction has weakened. Keep the chimney off if you notice a burning smell or unusual vibration.'],
  ['Choose a Jaipur kitchen chimney cleaning service with a clear quote for baffle filters, the oil collector and any internal degreasing.', 'Confirm what the provider cleans at each service level. Ask specifically about removable filters, the oil collector and the motor housing so you can compare quotes for the same work.'],
  ['Before kitchen chimney installation in Jaipur, check hob clearance, the exhaust route and who pays for drilling and duct materials.', 'Share photos of the hob, cabinets and proposed exit. Ask the installer to confirm the model clearance and permitted duct route before booking drilling or buying materials.'],
  ['Weak chimney suction and greasy filters? Compare cleaning and fault diagnosis and ask for a before-and-after extraction check in Jaipur.', 'Book cleaning when grease buildup is visible and request an extraction check afterward. If suction is still weak, ask for a separate diagnosis and quote.'],
  ['Compare Jaipur chimney service quotes by included work, visit fee, parts, access charges and follow-up support before you book.', 'Ask each provider to price the same model, access conditions and work. Compare the total and written follow-up terms so a lower visit fee does not hide extra labour.'],
];

const followUpFaqs = {
  'water-left-in-drum': ['What if the washer drains only partway?', 'Record how much water is left and whether you hear a pump sound during the drain phase. Share the programme and any displayed code so the technician can distinguish drainage from a failed spin.'],
  'door-not-sealing': ['Can I order a replacement gasket before the visit?', 'Check for an obstruction first and record the model number. Ask whether the door alignment or gasket is at fault before ordering a part that may be model-specific.'],
  'turntable-stopped': ['Does a stationary plate mean the motor has failed?', 'Check whether your model allows the plate to stay still in the selected programme. Report whether the removable plate and roller are seated correctly so the service team can narrow the cause.'],
  'repeated-power-trips': ['Who should check a trip after recent electrical work?', 'Tell the booking team what work was done and when the trip started. Ask whether they can assess the supply circuit or whether a qualified electrician needs to inspect it separately.'],
  'filter-service-record': ['What should the RO service invoice list?', 'Ask for each replaced stage, its part number or specification, and the service date. Keep the invoice with any model-specific flushing instructions for your next visit.'],
  'detergent-residue': ['Is the same drawer-cleaning method safe for every washer?', 'Use the instructions for your model to check whether the drawer lifts out and which parts can be rinsed. If residue returns, record the detergent type, dose and programme before requesting service.'],
  'uneven-compartment-cooling': ['Which temperature readings should I report?', 'Record the fresh-food and freezer readings separately, along with when you took them. Mention any recent power outage, delivery or long door opening rather than assuming which component failed.'],
  'unresponsive-keypad': ['What should I note if some microwave keys still work?', 'Write down the working keys, which buttons fail and whether the display shows a lock. Stop using the appliance if there is sparking or visible door damage and arrange inspection.'],
  'hot-water-runs-out': ['Does changing the hot-water outlet help diagnose the issue?', 'Tell the service team whether the symptom affects one tap or multiple outlets. Also note whether the water starts hot and cools early or never reaches the expected temperature.'],
  'low-tap-flow': ['Why mention whether flow slows after the first glass?', 'The initial flow and the flow after drawing water help describe the symptom on a storage-tank model. Tell the technician how long the purifier had to refill and whether the inlet supply changed.'],
  'error-code-visit': ['Can a Samsung washer error code be looked up without the model?', 'Record the exact code and model number before looking it up. The same-looking display can be interpreted differently across product families, so use the matching Samsung guide.'],
  'clicking-noise': ['Should I approve a compressor replacement based on sound?', 'Ask what diagnostic checks support the quote. Share a short recording and the temperature in each compartment so the technician can compare the sound with actual cooling performance.'],
  'convection-mode-fault': ['What helps distinguish a convection fault from a setup problem?', 'Write down the selected mode, target temperature and approved accessory. Check the IFB instructions for your model before repeating a test or booking an inspection.'],
  'replacement-site-readiness': ['What should a geyser replacement quote include?', 'Ask which charges cover removal, mounting, fittings and any electrical or plumbing changes. Check whether the installer can assess the wall and available clearance before fitting the new unit.'],
  'filter-alarm-checklist': ['Does a KENT indicator identify the same fault on every model?', 'Check the manual for your exact purifier before interpreting the indicator. Share an image of the light or display and the last service invoice when requesting a visit.'],
  'fan-noise': ['Is a recording useful for a noisy chimney?', 'Record which fan speed triggers the noise if you can do so safely. Keep the chimney off if you smell burning or notice unusual vibration.'],
  'baffle-filter-care': ['Can every chimney filter be washed?', 'Identify the filter type in the exact model manual. Grease filters and charcoal filters have different care instructions, so check before soaking or replacing either.'],
  'duct-and-mounting-checklist': ['Can I reuse the old chimney duct?', 'Have the installer compare its size, condition and route with the new model instructions. Ask which changes would add labour or materials before confirming the quote.'],
  'grease-and-weak-suction': ['What should I ask for if suction is still weak after cleaning?', 'Ask for a separate assessment of airflow, fan operation and the duct route. Request a separate quote for diagnosis or repair.'],
  'compare-service-quotes': ['What can make two chimney quotes difficult to compare?', 'Ask whether both include the same filters, oil collector and interior cleaning. Compare labour, parts, access charges and follow-up terms against that common scope.'],
};

const searchTitles = [
  'Washing Machine Repair in Jaipur: Water Left in the Drum',
  'Fridge Repair in Jaipur: Door Seal Gaps and Condensation',
  'Microwave Service and Repair in Jaipur: Turntable Not Spinning',
  'Geyser Repair in Jaipur: Breaker Trips While Heating',
  'RO Filter Service in Jaipur: Replacement and Flushing Checklist',
  'Washing Machine Service in Jaipur: Detergent Residue Checks',
  'Refrigerator Repair in Jaipur: Fridge Warm, Freezer Cold',
  'Microwave Repair in Jaipur: Keypad Not Responding',
  'Geyser Service in Jaipur: Hot Water Runs Out Too Soon',
  'RO Water Purifier Repair in Jaipur: Slow Flow at the Tap',
  'Samsung Washing Machine Repair in Jaipur: Error Code Checklist',
  'LG Refrigerator Repair in Jaipur: Clicking Noise and Cooling',
  'IFB Microwave Repair in Jaipur: Convection and Preheat Faults',
  'Electric Geyser Installation in Jaipur: Replacement Checklist',
  'Kent RO Service in Jaipur: Filter Alarm and Parts Checklist',
  'Kitchen Chimney Repair in Jaipur: Fan Noise and Vibration',
  'Kitchen Chimney Cleaning in Jaipur: Baffle Filter Service',
  'Kitchen Chimney Installation in Jaipur: Ducting and Clearance',
  'Kitchen Chimney Service in Jaipur: Weak Suction and Grease',
  'Kitchen Chimney Service in Jaipur: Compare Visit Fees and Quotes',
];

const searchQueries = {
  'water-left-in-drum': ['washing machine not draining', 'water stuck in washing machine drum', 'washer stops before spin'],
  'door-not-sealing': ['fridge door not sealing', 'fridge gasket gap', 'condensation around fridge door'],
  'turntable-stopped': ['microwave turntable not spinning', 'microwave plate not rotating', 'microwave roller ring check'],
  'repeated-power-trips': ['geyser trips breaker while heating', 'geyser trips MCB', 'water heater electrical inspection'],
  'filter-service-record': ['RO filter replacement and flushing', 'RO filter service checklist', 'RO filter replacement invoice'],
  'detergent-residue': ['washing machine leaves detergent residue', 'washing machine detergent drawer not emptying', 'detergent marks after washing'],
  'uneven-compartment-cooling': ['fridge warm but freezer cold', 'refrigerator uneven cooling', 'fridge and freezer temperature readings'],
  'unresponsive-keypad': ['microwave keypad not responding', 'microwave buttons not working', 'microwave control lock'],
  'hot-water-runs-out': ['geyser hot water runs out quickly', 'geyser hot water turns cold', 'water heater capacity check'],
  'low-tap-flow': ['RO water flow slow at the tap', 'RO purifier low output', 'RO flow drops after first glass'],
  'error-code-visit': ['Samsung washing machine error code diagnosis', 'Samsung washer model and error code', 'Samsung washer repair visit'],
  'clicking-noise': ['LG refrigerator clicking noise', 'LG fridge clicking and getting warm', 'LG refrigerator cooling check'],
  'convection-mode-fault': ['IFB microwave convection mode not working', 'IFB microwave not preheating', 'IFB convection repair visit'],
  'replacement-site-readiness': ['electric geyser replacement and installation', 'geyser mounting requirements', 'geyser removal and fitting quote'],
  'filter-alarm-checklist': ['Kent RO filter alarm', 'Kent purifier filter indicator', 'Kent RO filter compatibility'],
  'fan-noise': ['kitchen chimney fan making noise', 'kitchen chimney rattles', 'chimney fan inspection'],
  'baffle-filter-care': ['kitchen chimney baffle filter cleaning', 'chimney oil collector cleaning', 'baffle filter service scope'],
  'duct-and-mounting-checklist': ['kitchen chimney installation and ducting', 'kitchen chimney mounting clearance', 'chimney exhaust duct route'],
  'grease-and-weak-suction': ['kitchen chimney weak suction', 'chimney grease buildup', 'chimney cleaning and airflow check'],
  'compare-service-quotes': ['kitchen chimney service charges', 'compare chimney cleaning quotes', 'chimney visit fee and parts'],
};

const bookingAnchors = {
  washer: 'Check washing machine service availability',
  fridge: 'Check refrigerator service availability',
  microwave: 'Check microwave service availability',
  geyser: 'Check geyser service availability',
  ro: 'Check water purifier service availability',
  chimney: 'Check kitchen chimney service availability',
};

const symptomChecks = [
  "Before the visit, record three observations together: whether the drain pump can be heard, whether water leaves the hose, and whether the drum reaches the spin stage. These describe different parts of the cycle and are more useful than reporting that the washer simply stopped.",
  "Note which corner fails to seal and whether the gap changes after removing items from the door shelves. A photo with the door closed and a second photo of the visible gasket help distinguish an obstruction from damage to the seal.",
  "Tell the repair team whether the turntable stalls every time or only with a particular dish. Check the dish is allowed for the selected mode and does not extend past the tray. Leave drive and electrical checks to the technician.",
  "Report whether the breaker trips as soon as the switch is turned on or after water starts heating. If there is moisture around electrical fittings, keep clear and leave the heater off pending inspection.",
  "Put the service date, filter stages changed, part numbers and any flushing instructions on the same record. At the next visit, the provider can compare what was installed with the parts specified for your model.",
  "Separate powder left in the drawer from marks on clothes. Record which compartment held detergent and whether the issue happens on a short or normal programme. This gives the technician a repeatable cycle to review.",
  "Record the fridge and freezer readings at the same time and note whether the doors were opened often beforehand. A warm fridge with a cold freezer gives a technician a different starting point from both compartments warming together.",
  "Write a short list of which keys still respond and whether the display shows a lock symbol. If the microwave starts on its own, stop using it and report that directly when arranging service.",
  "For comparison, note the time from a full heating cycle to the first drop in water temperature. Include how many outlets were in use. Those details help separate tank capacity and mixing from a heating problem.",
  "Compare the first glass dispensed after the tank has rested with the flow shortly afterward. Record whether the stream recovers after waiting. This pattern is more useful for diagnosis than a single flow reading.",
  "Include the full Samsung model suffix in the booking notes. Send a photo of the displayed code and say whether it appeared during fill, wash, drain or spin. That lets the technician look up the right documentation before arriving.",
  "Pair your sound recording with notes about when the clicking occurs and whether either compartment is warming. A recording by itself cannot establish which component needs replacing.",
  "List the IFB programme, temperature setting and point at which it stops behaving as expected. Mention whether microwave-only and grill programmes are affected too, without repeating a test if the oven sparks or has visible damage.",
  "Send photos of the existing heater and mounting area before the visit. Ask for separate quote items for removal, mounting, required materials and commissioning, so a basic fitting quote can be compared fairly with a replacement quote.",
  "Photograph the Kent indicator and find the exact model and last service date before calling. Describe whether the alert is constant or appears during dispensing. A reset alone does not explain what triggered it.",
  "Write down the lowest speed at which the new noise starts and whether suction falls at the same time. A short recording from a safe distance can show whether it starts immediately or builds during operation.",
  "Identify the removable filter type before comparing plans. Ask whether the quote covers only filters or also the oil collector and accessible surfaces. Use the model manual to determine which filter parts can be cleaned.",
  "Include photos of the hob, cabinet clearance and possible exhaust point. Ask the installer to confirm the approved duct route before pricing drilling or reusing an existing duct.",
  "Note whether weak suction started gradually or after a cabinet or duct change. Compare cleaning and diagnosis as separate quote items so you know what will be checked if cleaning does not restore extraction.",
  "Ask both providers to quote the same chimney type, access conditions and work items. Compare the full visit cost, parts policy and what happens if the original issue returns.",
];

const guides = topics.map((topic, index) => {
  const [label, , group, symptom, heading, observe, check, visit, question, answer] = topic;
  const [followUpQuestion, followUpAnswer] = followUpFaqs[symptom];
  const [query, ...relatedQueries] = searchQueries[symptom];
  const focusKeyword = `${query} in Jaipur`;
  const title = searchTitles[index];
  const slug = slugOf(topic);
  const cluster = topics.filter(item => item[2] === group);
  const related = cluster[(cluster.indexOf(topic) + 1) % cluster.length];
  const [reference, referenceUrl] = brandReferences[label] || references[group];
  const [archiveTitle, archiveSlug] = relatedArchive[group];
  const servicePage = servicePages[group];
  const area = ['Mansarovar', 'Vaishali Nagar', 'Malviya Nagar', 'Jagatpura', 'Raja Park'][index % 5];
  const [description, decision] = bookingDecisions[index];
  return {
    title, slug, category: 'Appliance Repair', focusKeyword,
    image: `/media/blogs/jaipur-guide-${slug}.webp`,
    createdAt: '2026-11-28T00:00:00Z',
    isActive: true,
    metaTitle: title,
    metaDescription: description,
    excerpt: description,
    secondaryKeywords: relatedQueries.join(', '),
    content: [
      `## ${heading}`, decision, observe,
      '## What to include in your booking notes', symptomChecks[index],
      '## What to check before the visit', check,
      '## What to ask the technician', visit,
      '## Example booking scenario', examples[index],
      '## Book a doorstep visit in Jaipur', `If you live in ${area} or elsewhere in Jaipur, enter your exact pincode to check booking availability. Include your full address, floor and gate instructions, plus the model and notes above. [${bookingAnchors[group]}](/applications/appliance-repair?category=${categories[group]}), or [ask LocalPintu about the booking](/contact) if the required work is missing from the available plans.`,
      '## Related guides and reference', `If your issue is different, read about [${related[4].toLowerCase()}](/blogs/${slugOf(related)}). You can also read the [${archiveTitle}](/blogs/${archiveSlug}) or explore [${servicePage?.[0] || 'appliance repair in Jaipur'}](${servicePage?.[1] || '/applications/appliance-repair'}). For general background, see [${reference}](${referenceUrl}) and follow the manual for your exact model.`,
      '## Frequently asked questions', `### ${question}`, answer,
      `### ${followUpQuestion}`, followUpAnswer,
    ].join('\n\n'),
  };
});

const guidesBySlug = new Map(guides.map(guide => [guide.slug, guide]));
export const getJaipurApplianceGuide = slug => guidesBySlug.get(slug);
const existingLinks = Object.fromEntries(Object.entries(categories).map(([group, category]) => [
  category,
  topics.flatMap((topic, index) => topic[2] === group ? [[guides[index].slug, guides[index].title]] : []),
]));

export const applianceGuideLinks = { ...existingLinks };
for (const [category, links] of Object.entries(setupLinks)) {
  if (category !== "driver") applianceGuideLinks[category] = [...links, ...(existingLinks[category] || [])];
}

export function addJaipurApplianceGuides(blogs) {
  const slugs = new Set(blogs.map(blog => blog.slug));
  const titles = new Set(blogs.map(blog => blog.title?.trim().toLowerCase()));
  const additions = guides.filter((guide, index) => {
    const [label, subtitle] = topics[index];
    const previousTitle = `${label} in Jaipur – ${subtitle}`.toLowerCase();
    return !slugs.has(guide.slug) && !titles.has(guide.title.toLowerCase()) && !titles.has(previousTitle);
  });
  return [...additions, ...blogs.map(blog => {
    const guide = getJaipurApplianceGuide(blog.slug);
    if (!guide) return blog;
    const { title, metaTitle, metaDescription, excerpt, focusKeyword, secondaryKeywords } = guide;
    return { ...blog, title, metaTitle, metaDescription, excerpt, focusKeyword, secondaryKeywords };
  })];
}
