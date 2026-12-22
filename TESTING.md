
# FileSure — Testing Report

## Test Environment
- Browser: Google Chrome
- Application: FileSure CIN & LLPIN Checker
- Platform: Windows
- Testing type: Functional and responsive UI testing

## Test Cases

| Test | Input / Action | Expected Result |
|---|---|---|
| Valid CIN | L17110MH1973PLC019786 | Valid format |
| Valid CIN | U72900KA2020PTC134567 | Valid format |
| Valid LLPIN | AAA-1234 | Valid format |
| Invalid LLPIN | AB-1234 | Specific LLPIN error |
| Invalid identifier | INVALID123 | Invalid format |
| Unknown state | U12345XX2020PTC123456 | Unknown state error |
| Duplicate | Same CIN twice | Duplicate detected |
| Lowercase | Lowercase CIN | Normalized to uppercase |
| Empty input | Blank textarea | Helpful validation message |
| CSV export | Click Export CSV | CSV file downloaded |
| Multiple entries | Several lines | All entries analyzed |

## Limitations

- The application checks identifier structure, not official MCA registration.
- Listing status is decoded from the CIN prefix and is not independently verified.
- State and company-type mappings require authoritative reference verification.
- No live MCA database integration is currently implemented.

## Conclusion

FileSure demonstrates frontend development, JavaScript validation logic, error handling, data presentation, CSV export and responsive design.
