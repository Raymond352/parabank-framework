# Internal error when the registration and lookup pages are opened at the same moment

Found through TC-PARA-14-18, which stopped while setting up its customer, before any login API call. Investigated by failure-investigator.

## Original failure

- TC-PARA-14-18 requested `register.htm` and got status 500 after 87 ms.
- In the same millisecond, TC-PARA-15-06 requested `lookup.htm` from a different session and got status 200.
- The app failed while drawing `lookup.jsp`, although the failing visitor had asked for `register.htm`.

App log (UTC, which is the evening of 2026-12-19 local time; stack trace left out):

```
2026-12-20 00:34:56.169 [http-nio-8080-exec-12] ERROR org.springframework.web.servlet.tags.form.InputTag - Neither BindingResult nor plain target object for bean name 'lookupForm' available as request attribute
2026-12-20 00:34:56.178 [http-nio-8080-exec-12] ERROR com.parasoft.parabank.web.controller.ErrorController - Caught Error: org.apache.jasper.JasperException : An exception occurred processing [/WEB-INF/jsp/content/lookup.jsp] at line [13]
```

## Reproduction

Direct GET requests to the local app, each page in its own session. No customers were created.

| Run | Registration failed | Lookup failed | Total |
|---|---|---|---|
| One after the other | 0 of 50 | 0 of 50 | 0 of 100 requests |
| Both at the same moment | 30 of 100 | 14 of 100 | 44 of 100 pairs |

In each failed pair, one page returned status 500 with "An internal error has occurred" and the other loaded normally. Reported as PARA-32.

The app log for this run has 30 `lookup.jsp` failures and 14 `register.jsp` failures. They match the 30 failed registration requests and the 14 failed lookup requests.

## Cause

Inferred, not confirmed in the app's code: the two pages share state on the server, and one request overwrites it for the other.

## Files

- `TC-PARA-14-18-*`: screenshot, page snapshot and trace of the original failure.
- `TC-PARA-15-06-same-moment-trace.zip`: trace of the lookup request sent in the same millisecond.

The trace files (`.zip`) are kept on the test computer only and are not in the repository.
