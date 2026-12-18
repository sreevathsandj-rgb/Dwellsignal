from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import mm
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / 'public' / 'demo-properties'

properties = {
'aster-grove': {
 'name':'Aster Grove Residences','id':'PROP-DEMO-001','location':'Thoraipakkam, Chennai, Tamil Nadu',
 'docs':[
  ('sale-deed-extract.pdf','Sale Deed Extract','DEMO-SD-AG-2024-018','The fictional sale deed extract identifies Apartment A-304 in Block A. Survey reference: 18/2A. Declared undivided share: 420 sq. ft. Apartment carpet area: 780 sq. ft. Built-up area: 910 sq. ft. Seller: Kavya Raman (fictional). Buyer: Arjun Dev (fictional).', 'The property schedule and apartment identifier are internally consistent with the other supplied Aster Grove demonstration records.'),
  ('parent-deed-extract.pdf','Parent Deed Extract','DEMO-PD-AG-2018-006','The fictional parent deed references Survey 18/2A, Thoraipakkam Village. The sample ownership chronology records a transfer to the seller in 2021.', 'This generated extract is consistent with the fictional sale deed packet. It is not evidence of actual title.'),
  ('encumbrance-summary.pdf','Encumbrance Certificate Summary','DEMO-EC-AG-2026-001','Search window represented in this synthetic sample: 01-01-2018 to 30-11-2026. No transaction is seeded as an unresolved adverse entry in this demonstration.', 'This is a synthetic EC summary. It does not establish that the property has no encumbrances, claims, litigation or unregistered interests.'),
  ('land-record-extract.pdf','Land Record Extract','DEMO-LR-AG-2026-011','Synthetic land-record extract: Survey 18/2A, subdivision reference 18/2A1, Thoraipakkam Village. Parent survey and subdivision relationship is represented as consistent within this sample.', 'The reference is fictional and is not a Patta, Chitta, A-Register or government record.'),
  ('approved-plan-summary.pdf','Approved Plan Summary','DEMO-AP-AG-2020-004','Synthetic planning and building-plan summary for a five-floor residential block. The demonstration records describe four apartment units per floor.', 'This summary is illustrative only. It is not a planning permission, building permit or occupancy certificate.'),
  ('inspection-report.pdf','Property Inspection Report','DEMO-IN-AG-2026-021','Sample inspection dated 15-11-2026. No visible dampness or active plumbing fault is recorded in the inspected common areas. Routine maintenance observations are listed.', 'Inspection is simulated. It does not establish structural safety or replace inspection by qualified professionals.'),
 ]},
'meridian-heights': {
 'name':'Meridian Heights','id':'PROP-DEMO-002','location':'Perungudi, Chennai, Tamil Nadu',
 'docs':[
  ('sale-deed-extract.pdf','Sale Deed Extract','DEMO-SD-MH-2024-032','The fictional sale deed extract identifies Apartment A-304 in Block A. Survey reference: 42/3. Declared undivided share: 365 sq. ft. Apartment carpet area: 720 sq. ft. Built-up area: 875 sq. ft. Seller: Nila Estates (fictional). Buyer: Dev Anand (fictional). It refers to an earlier transfer instrument DEMO-LD-MH-2021-014.', 'The referenced transfer instrument is not included in the supplied demonstration packet.'),
  ('parent-deed-extract.pdf','Parent Deed Extract','DEMO-PD-MH-2019-009','The fictional parent deed references Survey 42/3, Perungudi Village and a land extent of 2,400 sq. ft. It describes a later subdivision record reference 42/3A in an annexure.', 'The relationship between the parent survey and subdivision reference requires independent survey correlation; the difference alone does not establish a defect.'),
  ('encumbrance-summary.pdf','Encumbrance Certificate Summary','DEMO-EC-MH-2026-003','Synthetic EC summary covers the period 01-01-2019 to 31-10-2026. One prior registered transfer is represented in the sample. Updated search coverage is requested for the intended assessment date.', 'This is a synthetic summary, not a government-issued EC and not a complete title search.'),
  ('land-record-extract.pdf','Land Record Extract','DEMO-LR-MH-2026-017','Synthetic land-record extract references Survey 42/3A, Perungudi Village. It displays a parent-survey reference of 42/3. The submitted sale deed uses 42/3 without the subdivision suffix.', 'Survey/subdivision identity needs correlation with official records and a qualified surveyor or advocate.'),
  ('approved-plan-summary.pdf','Approved Plan Summary','DEMO-AP-MH-2020-008','Synthetic plan summary describes a six-floor residential configuration. The packet does not include a separately identified building permit or completion/occupancy evidence.', 'The supplied document packet is incomplete. Applicability and required approvals depend on the specific project and statutory context.'),
  ('inspection-report.pdf','Property Inspection Report','DEMO-IN-MH-2026-028','Sample inspection dated 12-11-2026 records a small seepage mark near a common corridor. Cause not determined. Follow-up inspection is recommended.', 'Observation is simulated and must not be treated as a structural diagnosis.'),
 ]},
'lakeview-residences': {
 'name':'Lakeview Residences','id':'PROP-DEMO-003','location':'Pallikaranai, Chennai, Tamil Nadu',
 'docs':[
  ('sale-deed-extract.pdf','Sale Deed Extract','DEMO-SD-LR-2023-044','The fictional sale deed extract identifies Apartment B-304 in Block B. Survey reference: 76/5B. Carpet area: 745 sq. ft. Built-up area: 895 sq. ft. UDS: 390 sq. ft. Seller: Lakeview Developers (fictional). Buyer: Mira Kumar (fictional).', 'Synthetic property schedule used for the operational intelligence demonstration.'),
  ('parent-deed-extract.pdf','Parent Deed Extract','DEMO-PD-LR-2017-013','The fictional parent deed references Survey 76/5B, Pallikaranai Village. The demonstration chronology includes a prior transfer in 2020.', 'Generated sample record; not evidence of actual ownership.'),
  ('encumbrance-summary.pdf','Encumbrance Certificate Summary','DEMO-EC-LR-2026-006','Synthetic EC summary search window: 01-01-2017 to 30-11-2026. No unresolved adverse entry is seeded in this demonstration dataset.', 'This does not prove absence of encumbrances or claims.'),
  ('land-record-extract.pdf','Land Record Extract','DEMO-LR-LR-2026-022','Synthetic land-record extract references Survey 76/5B, subdivision 76/5B2, Pallikaranai Village. The parent and subdivision relationship is internally aligned for this demonstration.', 'Not an official land record. Independent verification remains necessary.'),
  ('approved-plan-summary.pdf','Approved Plan Summary','DEMO-AP-LR-2020-015','Synthetic plan summary describes a five-floor residential block with four apartments per floor and a shared vertical water stack.', 'Not a planning permission or building permit.'),
  ('inspection-report.pdf','Property Inspection Report','DEMO-IN-LR-2026-035','Initial inspection dated 01-10-2026 records no visible dampness near Apartment B-304. A later simulated observation on 15-11-2026 reports wall moisture in the same area. Cause is undetermined.', 'Demonstrates evidence drift between an earlier condition observation and a later observation.'),
 ]}
}

for slug, prop in properties.items():
    outdir = ROOT / slug / 'documents'
    outdir.mkdir(parents=True, exist_ok=True)
    for filename, title, ref, body, note in prop['docs']:
        path = outdir / filename
        c = canvas.Canvas(str(path), pagesize=A4)
        width, height = A4
        pages = [
            ('DEMO DOCUMENT COVER', [
                f"Property: {prop['name']}", f"Property ID: {prop['id']}", f"Location: {prop['location']}",
                f"Document type: {title}", f"Synthetic reference: {ref}",
                "Status: FICTIONAL DEMONSTRATION DATA", "", body
            ]),
            ('EXTRACTED FACTS AND LIMITATIONS', [
                "Illustrative extracted fields", body, "", "Evidence interpretation", note,
                "", "IMPORTANT LIMITATION", "This file is generated solely for a software demonstration.",
                "It is not an official certificate, registered instrument, government record, legal opinion or proof of title.",
                "All names, references, property descriptions and dates are fictional.",
                "Independent verification by qualified professionals and relevant authorities is required."
            ])
        ]
        for page_no, (heading, lines) in enumerate(pages, start=1):
            c.setFillColor(colors.HexColor('#142438'))
            c.rect(0, height-33*mm, width, 33*mm, fill=1, stroke=0)
            c.setFillColor(colors.white)
            c.setFont('Helvetica-Bold', 14)
            c.drawString(18*mm, height-17*mm, title)
            c.setFont('Helvetica', 8)
            c.drawString(18*mm, height-24*mm, f"{prop['name']}  |  {ref}")
            c.setFillColor(colors.HexColor('#B5473D'))
            c.setFont('Helvetica-Bold', 11)
            c.saveState()
            c.translate(width/2, height/2)
            c.rotate(32)
            c.setFillAlpha(0.16)
            c.drawCentredString(0, 0, 'FICTIONAL DEMO DOCUMENT')
            c.restoreState()
            c.setFillColor(colors.HexColor('#25364A'))
            c.setFont('Helvetica-Bold', 12)
            c.drawString(18*mm, height-47*mm, heading)
            y = height-60*mm
            for line in lines:
                if not line:
                    y -= 5*mm
                    continue
                c.setFont('Helvetica-Bold' if line in ('IMPORTANT LIMITATION', 'Evidence interpretation', 'Illustrative extracted fields') else 'Helvetica', 9.5)
                c.setFillColor(colors.HexColor('#29384B'))
                words = line.split(' ')
                current = ''
                wrapped = []
                for word in words:
                    candidate = (current + ' ' + word).strip()
                    if c.stringWidth(candidate, 'Helvetica', 9.5) > width-36*mm:
                        wrapped.append(current); current = word
                    else:
                        current = candidate
                if current: wrapped.append(current)
                for row in wrapped:
                    c.drawString(18*mm, y, row)
                    y -= 5*mm
                y -= 1.5*mm
            c.setStrokeColor(colors.HexColor('#D5DCE5'))
            c.line(18*mm, 18*mm, width-18*mm, 18*mm)
            c.setFont('Helvetica', 7.5)
            c.setFillColor(colors.HexColor('#65758B'))
            c.drawString(18*mm, 12*mm, 'FICTIONAL DEMO DOCUMENT — NOT OFFICIAL — NOT LEGALLY VALID')
            c.drawRightString(width-18*mm, 12*mm, f'Page {page_no} of 2')
            c.showPage()
        c.save()
print('Generated 18 fictional demonstration PDFs.')
