from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "docs" / "AbleSpace-Take-Data-Product-Understanding.docx"
SCREENSHOT = ROOT / "docs" / "images" / "ablespace-caseload-take-data.png"
BLACK = RGBColor(25, 26, 24)
BODY = RGBColor(48, 51, 47)
MUTED = RGBColor(102, 106, 99)
BLUE = RGBColor(46, 116, 181)
DARK_BLUE = RGBColor(31, 77, 120)
PURPLE = RGBColor(125, 92, 231)
GREEN = RGBColor(47, 133, 90)
AMBER = RGBColor(156, 104, 24)


def set_font(run, size=None, color=None, bold=None, italic=None, name="Calibri"):
    run.font.name = name
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), name)
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), name)
    if size is not None:
        run.font.size = Pt(size)
    if color is not None:
        run.font.color.rgb = color
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def add_numbering(document, fmt, text, left=720, hanging=360, color="2E74B5"):
    numbering = document.part.numbering_part.element
    abstract_ids = [int(item.get(qn("w:abstractNumId"))) for item in numbering.findall(qn("w:abstractNum"))]
    num_ids = [int(item.get(qn("w:numId"))) for item in numbering.findall(qn("w:num"))]
    abstract_id = max(abstract_ids, default=0) + 1
    num_id = max(num_ids, default=0) + 1
    abstract = OxmlElement("w:abstractNum")
    abstract.set(qn("w:abstractNumId"), str(abstract_id))
    multi = OxmlElement("w:multiLevelType")
    multi.set(qn("w:val"), "singleLevel")
    abstract.append(multi)
    level = OxmlElement("w:lvl")
    level.set(qn("w:ilvl"), "0")
    start = OxmlElement("w:start")
    start.set(qn("w:val"), "1")
    level.append(start)
    num_fmt = OxmlElement("w:numFmt")
    num_fmt.set(qn("w:val"), fmt)
    level.append(num_fmt)
    level_text = OxmlElement("w:lvlText")
    level_text.set(qn("w:val"), text)
    level.append(level_text)
    suffix = OxmlElement("w:suff")
    suffix.set(qn("w:val"), "tab")
    level.append(suffix)
    p_pr = OxmlElement("w:pPr")
    tabs = OxmlElement("w:tabs")
    tab = OxmlElement("w:tab")
    tab.set(qn("w:val"), "num")
    tab.set(qn("w:pos"), str(left))
    tabs.append(tab)
    p_pr.append(tabs)
    indent = OxmlElement("w:ind")
    indent.set(qn("w:left"), str(left))
    indent.set(qn("w:hanging"), str(hanging))
    p_pr.append(indent)
    level.append(p_pr)
    r_pr = OxmlElement("w:rPr")
    marker_color = OxmlElement("w:color")
    marker_color.set(qn("w:val"), color)
    r_pr.append(marker_color)
    bold = OxmlElement("w:b")
    r_pr.append(bold)
    level.append(r_pr)
    abstract.append(level)
    first_num = numbering.find(qn("w:num"))
    if first_num is None:
        numbering.append(abstract)
    else:
        numbering.insert(numbering.index(first_num), abstract)
    num = OxmlElement("w:num")
    num.set(qn("w:numId"), str(num_id))
    abstract_ref = OxmlElement("w:abstractNumId")
    abstract_ref.set(qn("w:val"), str(abstract_id))
    num.append(abstract_ref)
    numbering.append(num)
    return num_id


def apply_number(paragraph, num_id):
    p_pr = paragraph._p.get_or_add_pPr()
    num_pr = OxmlElement("w:numPr")
    ilvl = OxmlElement("w:ilvl")
    ilvl.set(qn("w:val"), "0")
    num = OxmlElement("w:numId")
    num.set(qn("w:val"), str(num_id))
    num_pr.append(ilvl)
    num_pr.append(num)
    p_pr.append(num_pr)


def configure_styles(document):
    styles = document.styles
    normal = styles["Normal"]
    normal.font.name = "Calibri"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    normal.font.size = Pt(11)
    normal.font.color.rgb = BODY
    normal.paragraph_format.space_before = Pt(0)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.1
    heading_tokens = {
        "Heading 1": (16, BLUE, 16, 8),
        "Heading 2": (13, BLUE, 12, 6),
        "Heading 3": (12, DARK_BLUE, 8, 4),
    }
    for name, (size, color, before, after) in heading_tokens.items():
        style = styles[name]
        style.font.name = "Calibri"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
        style.font.size = Pt(size)
        style.font.color.rgb = color
        style.font.bold = True
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True
        style.paragraph_format.keep_together = True


def add_page_number(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    label = paragraph.add_run("AbleSpace Take Data  |  Product Understanding  |  ")
    set_font(label, size=9, color=MUTED)
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instruction = OxmlElement("w:instrText")
    instruction.set(qn("xml:space"), "preserve")
    instruction.text = " PAGE "
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    value = OxmlElement("w:t")
    value.text = "1"
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run = paragraph.add_run()
    run._r.append(begin)
    run._r.append(instruction)
    run._r.append(separate)
    run._r.append(value)
    run._r.append(end)
    set_font(run, size=9, color=MUTED)


def configure_section(section):
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(1)
    section.right_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)
    header = section.header
    header_p = header.paragraphs[0]
    header_p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    header_p.paragraph_format.space_after = Pt(0)
    header_run = header_p.add_run("PRODUCT UNDERSTANDING")
    set_font(header_run, size=8.5, color=MUTED, bold=True)
    add_page_number(section.footer.paragraphs[0])


def add_kicker(document, text):
    paragraph = document.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(16)
    paragraph.paragraph_format.space_after = Pt(5)
    paragraph.paragraph_format.keep_with_next = True
    run = paragraph.add_run(text.upper())
    set_font(run, size=9, color=PURPLE, bold=True)


def add_title(document, text):
    paragraph = document.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(6)
    paragraph.paragraph_format.keep_with_next = True
    run = paragraph.add_run(text)
    set_font(run, size=28, color=BLACK, bold=True)


def add_subtitle(document, text):
    paragraph = document.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(14)
    run = paragraph.add_run(text)
    set_font(run, size=13, color=MUTED)


def add_metadata(document, label, value):
    paragraph = document.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(2)
    label_run = paragraph.add_run(f"{label}: ")
    set_font(label_run, size=10.5, color=BLACK, bold=True)
    value_run = paragraph.add_run(value)
    set_font(value_run, size=10.5, color=BODY)


def add_callout(document, label, text, color="7D5CE7", fill="F3F0FD"):
    paragraph = document.add_paragraph()
    paragraph.paragraph_format.left_indent = Inches(0.2)
    paragraph.paragraph_format.right_indent = Inches(0.15)
    paragraph.paragraph_format.space_before = Pt(8)
    paragraph.paragraph_format.space_after = Pt(10)
    paragraph.paragraph_format.line_spacing = 1.15
    p_pr = paragraph._p.get_or_add_pPr()
    p_pr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill}"/>'))
    borders = OxmlElement("w:pBdr")
    left = OxmlElement("w:left")
    left.set(qn("w:val"), "single")
    left.set(qn("w:sz"), "18")
    left.set(qn("w:space"), "8")
    left.set(qn("w:color"), color)
    borders.append(left)
    p_pr.append(borders)
    label_run = paragraph.add_run(f"{label}: ")
    set_font(label_run, size=10.5, color=BLACK, bold=True)
    text_run = paragraph.add_run(text)
    set_font(text_run, size=10.5, color=BODY)


def add_numbered_step(document, num_id, title, evidence, description):
    paragraph = document.add_paragraph()
    apply_number(paragraph, num_id)
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(8)
    paragraph.paragraph_format.line_spacing = 1.167
    paragraph.paragraph_format.keep_together = True
    title_run = paragraph.add_run(f"{title}  ")
    set_font(title_run, size=11, color=BLACK, bold=True)
    evidence_color = GREEN if evidence == "Observed" else AMBER
    evidence_run = paragraph.add_run(f"[{evidence}] ")
    set_font(evidence_run, size=9.5, color=evidence_color, bold=True)
    description_run = paragraph.add_run(description)
    set_font(description_run, size=11, color=BODY)


def add_bullet(document, num_id, title, text):
    paragraph = document.add_paragraph()
    apply_number(paragraph, num_id)
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(8)
    paragraph.paragraph_format.line_spacing = 1.167
    paragraph.paragraph_format.keep_together = True
    title_run = paragraph.add_run(f"{title}: ")
    set_font(title_run, size=11, color=BLACK, bold=True)
    body_run = paragraph.add_run(text)
    set_font(body_run, size=11, color=BODY)


def add_picture_with_alt(document, path, width, alt_text):
    paragraph = document.add_paragraph()
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    paragraph.paragraph_format.space_before = Pt(4)
    paragraph.paragraph_format.space_after = Pt(4)
    run = paragraph.add_run()
    drawing = run.add_picture(str(path), width=width)
    drawing._inline.docPr.set("descr", alt_text)
    return paragraph


def add_caption(document, text):
    paragraph = document.add_paragraph()
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(8)
    paragraph.paragraph_format.keep_with_previous = True
    run = paragraph.add_run(text)
    set_font(run, size=9, color=MUTED, italic=True)


def add_priority_item(document, heading, timing, text):
    paragraph = document.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(2)
    paragraph.paragraph_format.space_after = Pt(8)
    paragraph.paragraph_format.keep_together = True
    timing_run = paragraph.add_run(f"{timing.upper()}  ")
    set_font(timing_run, size=9, color=PURPLE, bold=True)
    heading_run = paragraph.add_run(f"{heading}. ")
    set_font(heading_run, size=11, color=BLACK, bold=True)
    text_run = paragraph.add_run(text)
    set_font(text_run, size=11, color=BODY)


def build_document():
    document = Document()
    configure_styles(document)
    section = document.sections[0]
    configure_section(section)
    decimal_id = add_numbering(document, "decimal", "%1.")
    questions_id = add_numbering(document, "decimal", "%1.")
    bullet_id = add_numbering(document, "bullet", "•")
    properties = document.core_properties
    properties.title = "AbleSpace Take Data - Product Understanding and UX Recommendations"
    properties.subject = "Technical assessment Part 2 submission"
    properties.author = ""
    properties.last_modified_by = ""
    properties.keywords = "AbleSpace, Take Data, Caseload, UX, product understanding"

    add_kicker(document, "AbleSpace technical assessment - Part 2")
    add_title(document, "Take Data: Product Understanding & UX Recommendations")
    add_subtitle(document, "A concise walkthrough of the Caseload entry point, the likely data-capture journey, and focused opportunities to improve clinician speed and confidence.")
    add_metadata(document, "Scope", "AbleSpace - Caseload tab - Take Data entry point")
    add_metadata(document, "Evidence", "Assessment-provided screenshot and visible interface cues")
    add_metadata(document, "Approach", "Observed behavior is separated from reasoned product inference")
    add_callout(
        document,
        "Core understanding",
        "Take Data is a student-scoped action launched from Caseload. Its job is to move a provider from identifying the right student to recording trustworthy service data with as little context switching as possible.",
    )
    document.add_heading("1. What the screen communicates", level=1)
    paragraph = document.add_paragraph("The Caseload view acts as the operational starting point for direct service work. Each student row carries the context a provider needs before opening data capture: due dates, collaborators, service time, school, and a dedicated Take Data action.")
    paragraph.paragraph_format.keep_together = True
    add_picture_with_alt(
        document,
        SCREENSHOT,
        Inches(6.5),
        "AbleSpace Caseload table with a highlighted Take Data action in the first student row",
    )
    add_caption(document, "Figure 1. Assessment-provided Caseload screenshot. The Take Data action is highlighted in the Actions column.")

    document.add_page_break()
    document.add_heading("2. Workflow in my own words", level=1)
    add_callout(
        document,
        "Evidence boundary",
        "The screenshot directly confirms the Caseload entry point and student-row action. Steps after the click are reasonable product inferences that I would validate in the live product before treating them as final requirements.",
        color="2E74B5",
        fill="EEF4FA",
    )
    add_numbered_step(document, decimal_id, "Open Caseload", "Observed", "From the Capture area, the provider opens Caseload to see the students assigned to them.")
    add_numbered_step(document, decimal_id, "Find the correct student", "Observed", "Search and row-level context help confirm the student, school, collaborators, and expected service time before documentation begins.")
    add_numbered_step(document, decimal_id, "Launch Take Data", "Observed", "The provider uses the dedicated action in the student row, keeping the interaction explicitly tied to that student instead of starting from a generic form.")
    add_numbered_step(document, decimal_id, "Confirm session context", "Inferred", "The next screen should carry the student automatically and collect or confirm service, provider, date, duration, and any session-specific context.")
    add_numbered_step(document, decimal_id, "Record target-level data", "Inferred", "The provider selects goals or programs, enters trials or measured values, records prompts or assistance, and adds concise clinical notes where needed.")
    add_numbered_step(document, decimal_id, "Review and save", "Inferred", "The system validates incomplete or inconsistent entries, preserves a draft, and clearly confirms when the session is saved and available to downstream reporting.")
    document.add_heading("What good completion should feel like", level=2)
    add_bullet(document, bullet_id, "Fast", "The right student and service context are already present, so the provider can reach the first data entry quickly.")
    add_bullet(document, bullet_id, "Safe", "Draft state, validation, and a clear saved indicator prevent accidental data loss or ambiguous submission state.")
    add_bullet(document, bullet_id, "Traceable", "The record retains who entered the data, when it was captured, and what changed after the initial save.")

    document.add_page_break()
    document.add_heading("3. UX and functionality improvements", level=1)
    add_bullet(document, bullet_id, "Preserve Caseload context", "Open Take Data in a focused workspace or full-height drawer with a persistent student header and a clear return path. Returning should restore the user's search, sort, and scroll position.")
    add_bullet(document, bullet_id, "Make save state unmistakable", "Use visible Draft, Saving, Saved, and Needs attention states. Autosave locally during entry and provide recovery when a tab closes, connectivity drops, or a session times out.")
    add_bullet(document, bullet_id, "Optimize repeated entry", "Support keyboard navigation, quick repeat actions, sensible defaults from the previous target, and large touch targets for tablet use during live sessions.")
    add_bullet(document, bullet_id, "Explain the measurement", "Show the goal definition, unit, prompt hierarchy, and required fields next to the input. Inline validation should explain how to fix an issue without discarding work.")
    add_bullet(document, bullet_id, "Provide useful session context", "Surface the last session date, most recent value, and a lightweight trend when it helps interpretation, while avoiding anchoring the provider to a previous answer.")
    add_bullet(document, bullet_id, "Support accessible operation", "Maintain strong contrast, visible focus, descriptive control labels, 44-pixel touch targets, logical tab order, screen-reader announcements, and reduced-motion behavior.")
    add_bullet(document, bullet_id, "Prevent collaboration conflicts", "Show when another collaborator is editing the same session, retain an audit trail, and provide a safe merge or resolution path instead of silently overwriting data.")
    add_bullet(document, bullet_id, "Close the loop", "After save, confirm what was recorded and offer clear next actions: return to Caseload, view the session, open progress, or start another student's entry.")
    document.add_heading("Recommended delivery order", level=2)
    add_priority_item(document, "Reliability foundation", "Now", "Autosave, explicit save state, draft recovery, validation, and context-preserving navigation reduce the highest-risk failure modes.")
    add_priority_item(document, "Faster capture", "Next", "Keyboard-first entry, reusable target patterns, last-session context, and tablet ergonomics shorten documentation time.")
    add_priority_item(document, "Advanced resilience", "Later", "Offline capture, conflict resolution, and richer cross-session comparisons add value after the core path is dependable.")

    document.add_page_break()
    document.add_heading("4. How I would validate the product", level=1)
    add_bullet(document, bullet_id, "Time to first data point", "Measure elapsed time from Take Data click to the first valid entry. Segment by new and experienced providers.")
    add_bullet(document, bullet_id, "Completion and recovery", "Track started sessions, completed sessions, abandoned drafts, recovered drafts, and successful retries after connection failures.")
    add_bullet(document, bullet_id, "Correction rate", "Monitor validation errors, post-save edits, duplicate sessions, and records reopened because the saved state was unclear.")
    add_bullet(document, bullet_id, "Interaction efficiency", "Measure keystrokes or taps per trial, repeated-field reuse, and whether defaults are accepted or frequently changed.")
    add_bullet(document, bullet_id, "Accessibility success", "Test keyboard-only and screen-reader completion, focus order, contrast, zoom, tablet touch operation, and error announcement quality.")
    document.add_heading("Questions I would verify in the live product", level=2)
    add_numbered_step(document, questions_id, "Data model", "To verify", "Which measurement types, prompt levels, service codes, notes, and signatures can a session contain?")
    add_numbered_step(document, questions_id, "Permissions", "To verify", "Who can create, edit, reopen, approve, or delete a session, and how are changes audited?")
    add_numbered_step(document, questions_id, "Connectivity", "To verify", "Is data capture expected in environments with weak or intermittent connectivity, and what is the recovery contract?")
    add_numbered_step(document, questions_id, "Downstream use", "To verify", "Which reports, progress views, billing workflows, or compliance checks consume the saved data?")
    add_callout(
        document,
        "Product principle",
        "A clinical data-entry flow should be fast enough to use during service delivery and explicit enough that a provider never has to wonder whether the right student's data was saved correctly.",
        color="2F855A",
        fill="EDF7F1",
    )

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    document.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    build_document()
