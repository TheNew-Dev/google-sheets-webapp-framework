# ProSheet - Google Sheets Web App Framework (No Code)

A lightweight Google Apps Script framework that transforms a standard Google Sheet into a secure, multi-user web portal using no-code configuration.

This repository provides the client-side frontend for a powerful, configuration-driven backend framework. It is designed for operations teams, data managers, and developers who need to rapidly deploy internal tools without spinning up traditional databases and custom backends.

By utilizing a central **Config** tab within Google Sheets, administrators can define column data types, enforce strict cross-column mathematical validation, handle file uploads directly to Google Drive, implement cascading dependencies, and manage row-level user permissions—all without writing a single line of code. It effectively turns Google Sheets into a secure, dynamic Backend-as-a-Service (BaaS).

## ✨ Features

* **Row-Level Security & Admins:** Users log into the web app and can only see/edit rows where their email is assigned. **Row Admins** have elevated privileges to edit or delete records.
* **Smart Deletions:** Admins can choose to "Soft Delete" (hide the row from the UI) or "Hard Delete" (clear contents safely without breaking sheet formatting).
* **Direct File Uploads:** Supports secure file uploads directly to a specified Google Drive folder, complete with local size and extension validation, and automatic file prefixing (`ColumnName_RowNumber_FileName`).
* **Auto-Auditing:** The `CreatedBy` field automatically locks and securely captures the submitter's email upon creation.
* **No-Code Configuration:** Define column data types (text, number, date, dropdown, checkbox, file, email), editability, and static options directly in the spreadsheet.
* **Strict Length Enforcement:** Set exact minimum and maximum character/digit limits on text and number fields, verified both in the browser and securely on the backend.
* **Create-Only & Hidden Fields:** Lock fields immediately after row creation (e.g., initial request details), or hide internal calculation/admin columns entirely from the frontend UI.
* **Cascading Dynamic Dropdowns:** Create dependencies (e.g., `Manager` ➔ `Supervisor` ➔ `Assistant`) that populate dynamically from a reference sheet.
* **Cross-Column Validation Engine:** Enforce strict mathematical rules before a row saves (e.g., `HoursSpent + ExtraHours <= MaxHours`). Smartly bypasses limits if budget columns are left blank.
* **Conditional Requirements:** Make fields mandatory based on dynamic criteria (e.g., If `Priority == 'High'`, then `DueDate` is required).

---

## 🚀 Setup Guide

You need a Google account and a computer. The menu does not show in the phone app.

1. **Make your copy.** Open the [template](https://docs.google.com/spreadsheets/d/1T9t2iGWQFC_V3Z3AvWiV4dH5uujz7qtbkOVXcXDX1G8/copy) and press **Make a copy**. The script comes along with it.
2. **Open the setup.** In your copy, wait for the menu **My web app** to appear next to Help, then choose **My web app > Set up**. The first time, Google asks for your permission (see [below](#what-google-asks-you-to-allow)). If no window opens after that, choose **Set up** once more.
3. **Answer the questions.** Name your app, add the people who may use it, check the time zone, choose what each column is for, and press **Save**. Step 3 of the window tells you if anything still needs fixing.
4. **Put it online.** Step 4 of the window opens the right page. There, press **Deploy > New deployment**, check that it says *Web app*, *Execute as: Me* and *Who has access: Anyone with Google account*, and press **Deploy**.
5. **Share the link.** Open it once yourself, then send it to your people. They sign in with a code that the app emails them. Colleagues in your own Google Workspace company don't need a code.

Changes to your columns, rules or people show up within about a minute. You don't have to deploy again.

### What Google asks you to allow

The app runs with your account, so Google asks you (and only you) to allow it to:

* see and change your spreadsheets and Drive files: to reach your sheet and keep uploaded files
* send email as you: to send the sign-in codes
* know your email address, show windows in the spreadsheet, and connect to GitHub: to look for a new version

These permissions cover *all* your Sheets and Drive files, not only this one. With a Gmail account you also see "Google hasn't verified this app", because Google has not reviewed the script. If you trust the script, choose **Advanced > Go to ...**. If you don't want this on your main account, make your copy in a separate Google account.

### Update an app you already have

**Only get the new version.** In your spreadsheet, open **Extensions > Apps Script**, click **DataLib** on the left, choose the highest version and press **Save**. Then **Deploy > Manage deployments**, press the pencil, choose **New version** and press **Deploy**. Your link and your settings stay the same.

**Fix the time zone.** If `ModifiedAt` shows the time of another country, open **File > Settings** in the spreadsheet and choose your time zone. With the new `Code.gs` (see below) you can also do it in **My web app > Set up**. Rows that are already there keep the dates and times they show. Only new changes use the new time zone.

**Also stop sharing your spreadsheet** (recommended). In the old setup everyone who used the app needed the spreadsheet itself, and could open it and see every row. To change that:

1. Update the version as above, but don't deploy yet.
2. Replace your `Code.gs` with the new one from this repository. Leave `SPREADSHEET_ID` empty if you opened the script from your spreadsheet.
3. In `appsscript.json`, replace the `oauthScopes` list with the one below.
4. **Deploy > Manage deployments**, pencil, **New version**, and set *Execute as* to **Me**. Press **Deploy**.
5. Reload the spreadsheet, choose **My web app > Set up**, add your people and press **Save**.
6. Open the app's link once in a private window and sign in with a code. If that works, press **Share** in the spreadsheet and in the upload folder, and set both to **Restricted**.

```json
"oauthScopes": [
  "https://www.googleapis.com/auth/spreadsheets",
  "https://www.googleapis.com/auth/drive",
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/script.external_request",
  "https://www.googleapis.com/auth/script.container.ui",
  "https://www.googleapis.com/auth/script.send_mail"
]
```

---

## 🛠️ Configuration Guide (The `Config` Sheet)

The **Set up** window writes the first two tables of the `Config` tab for you, so you only need this part for rules between columns, or if you prefer to type the settings yourself. The tab holds 6 tables side by side. The app finds them by their headings in row 1, so don't change those.

### 1. Main Column Definitions
This section controls the UI and basic behavior of every field.

* **`ColumnName`**: Must exactly match the header in your `Data` tab.
* **`DataType`**: Choose from `text`, `number`, `date`, `dropdown`, `checkbox`, `email`, or `file`.
* **`CreateOnly`**: (`TRUE`/`FALSE`) If TRUE, users can fill this field out when creating a new entry, but it becomes read-only when editing the row later.
* **`Editable`**: (`TRUE`/`FALSE`) If TRUE, the field can be edited in the main table.
* **`Required`**: (`TRUE`/`FALSE`) If TRUE, the form cannot be saved if this field is blank.
* **`MinLength` / `MaxLength`**: Set explicit numeric limits on how many characters/digits a user can type. (e.g., Set both to `10` for strict 10-digit enforcement).
* **`DropdownOptions`**: A comma-separated list of static options for dropdowns (e.g., `Low, Medium, High`). Leave blank if using Cascading dropdowns.
* **`AllowedExtensions`**: (For `file` types only) Comma-separated list of allowed file types (e.g., `jpg, jpeg, pdf`).
* **`MaxFileSizeMB`**: (For `file` types only) The maximum file size allowed in Megabytes (e.g., `3`).
* **`Description`**: Text that appears as a tooltip when a user hovers over the field.
* **`FreezeUpTo`**: (`TRUE`/`FALSE`) Pins this column to the left side of the web app so it stays visible while scrolling horizontally.
* **`Hidden`**: (`TRUE`/`FALSE`) Completely hides the column from the Web App UI (perfect for internal tracking like `RowAdmin` or `IsDeleted`).

> **💡 Pro-Tip for Mobile Numbers & ZIP Codes:** 
> Always set the `DataType` for phone numbers and ZIP codes to **`text`** (not `number`). This prevents Google Sheets from automatically deleting leading zeros (e.g., turning `098765` into `98765`) and ensures `MinLength` and `MaxLength` rules evaluate the exact characters the user typed.

### 2. Sheet-Wide Settings 
General application controls.

* **`WebsiteTitle`**: The name of your application. This dynamically updates the header `<h1>` and the browser tab title.
* **`AllowNewEntries`**: Set Value to `TRUE` or `FALSE` to toggle whether users see the "+ Add new entry" button.
* **`UploadFolderId`**: The Google Drive folder where uploaded files are saved. The Set up window makes a private one for you. *(Only if your app runs as "User accessing the web app", users need Editor access to this folder.)*
* **`TimeZone`**: The time zone in which `ModifiedAt` is saved, for example `Asia/Kolkata`. New apps start with India time. Please change it in the Set up window and not here, because the window also changes the time zone of the spreadsheet itself, and that is the one that counts.
* **`WhoCanSignIn`**: Who may use the app. Emails separated by commas, `@mycompany.com` for a whole company, or `ANYONE`. People who already have a row in `Data` can always sign in. If it is blank, only they can sign in with a code.

### 3. Validation Rules 
Enforce cross-column mathematical or logical rules. Checked securely on the backend before any save occurs. 
*Note: If an optional limit column (like `MaxHours`) is left blank in the spreadsheet, the math engine intelligently skips the rule for that row.*

| RuleName | LeftColumns | Operator | RightColumns | ErrorMessage |
| :--- | :--- | :--- | :--- | :--- |
| **Total incl. extra within budget** | `HoursSpent,ExtraHours` | `<=` | `MaxHours` | "Regular + extra hours cannot exceed the max hours allowed." |

### 4. Conditional Requirements 
Dynamically force users to fill out specific fields based on criteria. Trigger operators support text matches (`==`, `!=`) and numeric bounds (`<`, `>`, `<=`, `>=`). 
*Note: If the `TriggerOperator` column is left blank, the system defaults to `==` automatically. That is also the easiest way to write it: Google Sheets reads a typed `==` as a broken formula. If you want to see it in the cell, type `'==`.*

| TriggerColumn | TriggerOperator | TriggerValue | RequiredColumn | RequiredErrorMessage |
| :--- | :--- | :--- | :--- | :--- |
| **Status** | `==` | `In Progress,Done` | `HoursSpent` | "Enter hours spent once work has started." |
| **HoursSpent** | `>=` | `5` | `ManagedBy` | "Select ManagedBy when hours spent is greater than or equal to 5." |

### 5. Cascading Dropdowns
Drive your dropdown options dynamically from the `Lookup` tab. By mapping dependencies, dropdowns filter automatically based on parent selections.

| TargetColumn | SourceSheet | SourceColumn | DependsOnColumns | FilterColumns |
| :--- | :--- | :--- | :--- | :--- |
| **ManagedBy** | `Lookup` | `Manager` | | |
| **SupervisedBy** | `Lookup` | `Supervisor` | `ManagedBy` | `Manager` |
| **AssistedBy** | `Lookup` | `Assistant` | `ManagedBy,SupervisedBy` | `Manager,Supervisor` |

### 6. Conditional Editability
Dynamically lock or unlock form fields based on user selections in other columns. This overrides the base `Editable` setting.

| EditTriggerColumn | EditTriggerOperator | EditTriggerValue | EditableColumn |
| :--- | :--- | :--- | :--- |
| **Status** | `==` | `In Progress,Done` | `HoursSpent` |

*In this example, the `HoursSpent` field is greyed out and locked. It instantly unlocks only when the user selects "In Progress" or "Done" from the Status dropdown.*
---

## 🔒 Security Notes
* **Keep the spreadsheet private.** The app decides who sees which row. Anyone who can open the spreadsheet itself gets around that and sees everything. With *Execute as: Me*, nobody but you needs it.
* **Data ownership:** The `Email` column decides whose row it is. Several people can share a row: separate their emails with commas. People in `RowAdmin` can also see, change and delete the row.
* **Checked twice:** Every rule is checked in the page and again before anything is saved, including file types and sizes.
* **Hidden columns** stay on the server and never reach a visitor's browser.
* **Sign-in codes** work for 10 minutes and once. A visitor stays signed in for 30 days on that device. **Set up > Put it online > Sign everyone out** ends all sign-ins.
* **Limits:** The emails go out from your account. Google lets a Gmail account send to about 100 people a day, and a Workspace account to about 1,500, so a very large group is better off in a Google Workspace company, where no codes are needed.

## Licence

MIT, © 2026 TheNew-Dev. See `LICENSE`.
