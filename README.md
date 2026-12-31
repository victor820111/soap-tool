# 復健科門診 SOAP 工具

**繁體中文** | [English](#english)

單一離線 HTML：點選項目，產生英文 S/O/A/P 文字，再貼到 HIS。附 ICD-10-CM 2023 查詢。

- **使用**：下載 `rehab-soap.html`，用瀏覽器開啟。
- **看診畫面**：右上角按鈕或 F2。選項改成英文，收起提示；滑鼠停留才顯示中文，診斷不顯示中文。
- **中文 S**：認得的小句轉成英文，認不得的保留原文並標出。複製前請核對。
- **修改**：改 `src/` 後執行 `node build.js`，測試沒過不會輸出。
- **資料**：不會上傳病人資料。測試句皆為虛構。
- **診斷碼**：來自美國 CDC 公開的 ICD-10-CM FY2023 檔案。

⚠️ 建議診斷、注射針具與配方只是作者整理的提示，不是醫療建議；內容可能有誤，臨床決定由醫師負責。

---

<a id="english"></a>

# Rehabilitation Clinic SOAP Builder

An offline, single-file web page that helps a physical medicine and rehabilitation (PM&R) clinician write an outpatient SOAP note. Tick the relevant items or type freely, and the tool builds an English S/O/A/P note that can be copied into a hospital information system. ICD-10-CM 2023 lookup is built in.

> **Language:** the generated note is in English. The interface, tips and exam instructions are mainly in Traditional Chinese. In clinic view, most option buttons switch to English.

### Example

Typed:

```text
55F, R shoulder pain x 3 mo, worse w/ overhead activity, night pain (+), no trauma
```

Generated S:

```text
55F with right shoulder pain x 3 mo. Worse with overhead activity. Associated: night pain.
Denies trauma.
```

### Features

**Subjective**
- Reads free text in English, Chinese or a mix, using keyword rules rather than AI.
- Shows what it understood as present or denied, then suggests questions still to ask, including red flags.
- Reorders the text into a short, structured paragraph. If reordering could change the meaning, it keeps the original order.
- Converts recognised Chinese clauses into English. Unrecognised clauses stay in Chinese and are highlighted for review.

**Objective**
- Ten tabs: neck, shoulder, elbow, wrist/hand, low back, hip, knee, ankle/foot, neurorehabilitation and paediatric development.
- Special tests with instructions on technique, positive findings and cautions; range of motion, muscle strength, reflexes and sensation.
- Paste boxes for X-ray, CT, MRI and ultrasound reports. Only the impression goes into the note by default.

**Assessment**
- Common diagnoses for each region, with laterality handled for you.
- Offline search of the billable ICD-10-CM 2023 codes (73,639) by code or English keyword. Chinese keywords work for the common diagnoses.

**Plan**
- Modalities, exercise, medication, procedures and follow-up.
- Ultrasound-guided injection details, needle suggestions with their sources, and a dextrose dilution calculator.
- Alerts for selected conflicts, such as electrotherapy with a pacemaker.

**Workflow**
- Three visit types: new patient, follow-up and rehabilitation renewal.
- Clinic view (F2) hides teaching prompts and shows English options, for use when patients can see the screen.
- Reusable templates, and an issue list for noting what to improve.

### Getting started

1. Download [`rehab-soap.html`](rehab-soap.html).
2. Open it in a modern desktop or mobile browser. No installation, account or internet connection is needed.
3. Choose the visit type and body region, then type or tick the findings.
4. Review and edit the generated text, then copy the whole note or a single section.

### Privacy

- The page does not send patient data anywhere.
- The current note is not saved. Refreshing or closing the page clears it, so copy it first.
- Settings, templates and the issue list are stored in the local browser. **Do not put names, chart numbers or other identifiers in template names or the issue list.**

### Development

Requires Node.js; there are no package dependencies.

```bash
node build.js
```

This runs the text tests and consistency checks, then writes `rehab-soap.html`. If a check fails, no file is written.

| Path | Purpose |
|---|---|
| `src/app.html` | Page, styles and interface logic |
| `src/config.js`, `src/dx.txt` | Regions, options, templates and common diagnoses |
| `src/how.js` | Exam instructions and suggestions |
| `src/sense.js`, `src/en.js` | Reading of free-text symptoms |
| `src/para.js`, `src/zh.js` | English paragraph output and Chinese-to-English conversion |
| `src/inj.js` | Injection targets, needles and dextrose recipes |
| `src/label.js` | Short button labels for clinic view |
| `test/` | Automated tests; all sample sentences are fictional |

### Limitations

- Rule-based reading can miss or misread unusual wording. **Check every note before signing it.**
- Diagnosis suggestions are keyword matches, not a diagnosis.
- ICD-10-CM 2023 is included because Taiwan's National Health Insurance uses that edition. Check which edition applies where you practise.

### Disclaimer

This is a documentation aid, not a medical device or medical advice. Suggested diagnoses, exam instructions, needles and recipes were compiled by the author and may contain errors. The treating clinician is responsible for all clinical decisions and for the final record.

Diagnosis codes come from the public ICD-10-CM FY2023 files of the US CDC.
