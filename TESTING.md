# FileSure — Testing Report

## 1. Testing Overview

FileSure is a browser-based CIN and LLPIN format checker. Testing covers identifier validation, error handling, user experience and responsive layout.

## 2. Test Cases

| Test | Input | Expected Behaviour |
|---|---|---|
| Valid CIN | L17110MH1973PLC019786 | Format accepted |
| Valid CIN | U72900KA2020PTC134567 | Format accepted |
| Valid LLPIN | AAA-1234 | Format accepted |
| Invalid identifier | INVALID123 | Clear format error |
| Invalid LLPIN | AB-1234 | LLPIN-specific format error |
| Unknown state code | U12345XX2020PTC123456 | Unknown state error |
| Lowercase input | u72900ka2020ptc134567 | Normalized to uppercase |
| Empty input | Blank | Input validation message |
| Duplicate input | Same identifier twice | Duplicate warning/error |

## 3. Screenshots

- 01-homepage.JPG — Homepage and interface.
- 02-valid-results.JPG — Valid-format test results.
- 03-error-result.JPG — Invalid-format test results.
- 04-mobile-view.JPG — Responsive mobile layout.

## 4. Limitations

- The application validates identifier structure and decodes selected fields.
- It does not connect to the Ministry of Corporate Affairs database.
- It does not confirm whether a company or LLP is currently registered or active.
- Listing status is inferred from the CIN prefix and is not independently verified.
- Decoded information should not be treated as an official company record.

## 5. Conclusion

The application demonstrates browser-based identifier validation, understandable error messages, result presentation and CSV export. Further development could include an authoritative MCA data integration.
