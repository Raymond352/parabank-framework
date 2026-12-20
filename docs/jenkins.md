# Jenkins

Jenkins runs the tests from the `Jenkinsfile` every night between 02:00 and 02:59, and whenever you click **Build Now**. Chrome is visible (headed) on Jenkins only. `npm test` stays headless.

## What the computer needs

- Windows, Java 21, Git, Node.js, Google Chrome and Docker Desktop.
- The ParaBank container, named `parabank`, on port 8080.
- SqlTool 2.7.4 in that container at `/opt/sqltool-2.7.4.jar`, for the database tests.

## Set up Jenkins once

1. Create the folder `C:\Jenkins`. Keep it out of OneDrive.
2. Download the LTS file `jenkins.war` from <https://www.jenkins.io/download/> into it.
3. Open PowerShell and start Jenkins on port 8081, because ParaBank uses 8080:

   ```powershell
   $env:JENKINS_HOME = 'C:\Jenkins\home'
   java -jar C:\Jenkins\jenkins.war --httpPort=8081 --httpListenAddress=127.0.0.1
   ```

4. Open <http://localhost:8081>, enter the password shown in the PowerShell window, choose **Install suggested plugins** and create your user.

Do not install Jenkins as a Windows service: a service has no desktop, so you would not see Chrome.

## Create the job once

1. **New Item**, name it `parabank-tests`, choose **Pipeline**.
2. Under **Pipeline**, choose **Pipeline script from SCM**, then **Git**.
3. Repository URL: `https://github.com/Raymond352/parabank-framework.git`. No credentials are needed, because the repository is public.
4. Branch: `*/main`. Script path: `Jenkinsfile`. Save.
5. Click **Build Now**. Jenkins learns the nightly schedule from this first run.

## Set up the email report once

Jenkins emails an HTML summary after every run, with the Playwright report attached. The address and the mail account are stored in Jenkins only. Never write them in this repository: it is public.

With Gmail:

1. The Google account needs 2-Step Verification. Then create an app password at <https://myaccount.google.com/apppasswords>. Jenkins cannot use the normal password.
2. In Jenkins, open **Manage Jenkins**, then **System**, and find **Extended E-mail Notification**.
3. SMTP server: `smtp.gmail.com`. SMTP port: `465`.
4. Open **Advanced**, add a credential of the kind **Username with password** (the Gmail address and the app password), select it, and tick **Use SSL**.
5. **Default Content Type**: HTML. **Default Recipients**: the address that should get the report.
6. Under **Jenkins Location**, set **System Admin e-mail address** to the same Gmail address. Save.

If no email arrives, look at the end of the build's **Console Output** and in the spam folder. A mail problem does not change the test result.

## Reading the result

| Colour | Meaning |
|---|---|
| Green | Every test passed |
| Yellow (unstable) | The tests ran and some failed |
| Red (failed) | The tests could not run, for example because ParaBank or Docker was down |

Yellow is expected until the open app defects are fixed. 18 tests fail because of them: PARA-29 (4), PARA-30 (6), PARA-33 (7) and PARA-34 (1, TC-PARA-17-22, which fails whenever the browser's time zone is west of UTC). The test result page shows which failures are new.

The Playwright report, with screenshots and videos, is under **Build Artifacts**. Download it as a zip, unpack it and open `index.html`: Jenkins blocks its scripts when it is opened directly.

## Good to know

- **The nightly run needs** the computer on and awake, you logged in to Windows, and the Jenkins window and Docker Desktop running. Otherwise that night is skipped or fails.
- **Do not run `npm test` during a Jenkins run.** Both use the same ParaBank, and simultaneous visitors can trigger PARA-31 and PARA-32.
- **Leave the Chrome windows alone** while the tests run. Clicking in them can make a test fail.
- **Each run adds made-up customers** to the local ParaBank database. Nothing is reset.
