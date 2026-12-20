// Runs the ParaBank tests every night and on "Build Now". Setup: docs/jenkins.md
// Chrome is headed here, by the user's choice, so Jenkins must run in a logged-in Windows session, not as a service.
pipeline {
  agent any

  triggers {
    // Once a night, between 02:00 and 02:59.
    cron('H 2 * * *')
  }

  options {
    disableConcurrentBuilds()
    timeout(time: 45, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '14', artifactNumToKeepStr: '5'))
  }

  environment {
    CI = 'true'
    PLAYWRIGHT_JUNIT_OUTPUT_FILE = 'test-results/junit.xml'
    // Without this, the HTML report opens after a failure and the build never ends.
    PLAYWRIGHT_HTML_OPEN = 'never'
  }

  stages {
    stage('Check ParaBank') {
      steps {
        // Does nothing if the container is already running.
        bat 'docker start parabank'
        bat 'curl.exe --fail --silent --show-error --output NUL --retry 30 --retry-delay 2 --retry-all-errors http://localhost:8080/parabank/index.htm'
        // The database tests need SqlTool inside the container.
        bat 'docker exec parabank test -f /opt/sqltool-2.7.4.jar'
      }
    }

    stage('Install') {
      steps {
        bat 'npm ci'
      }
    }

    stage('Test') {
      steps {
        script {
          // One worker: one browser at a time, and PARA-31 and PARA-32 cannot fail tests at random.
          int code = bat(returnStatus: true, script: 'npx playwright test --headed --workers=1 --reporter=list,junit,html')
          // Failed tests make the build UNSTABLE (yellow). A missing result file makes it FAILED (red).
          junit 'test-results/junit.xml'
          if (code != 0 && currentBuild.currentResult == 'SUCCESS') {
            error "Playwright stopped with code ${code}, but no test is marked as failed. See the log."
          }
        }
      }
    }
  }

  post {
    always {
      archiveArtifacts artifacts: 'playwright-report/**', allowEmptyArchive: true
      // The address and the mail account are set in Jenkins, never in this public file. See docs/jenkins.md
      // Only index.html is attached: mail services block the full report because it contains scripts in separate files.
      emailext(
        to: '$DEFAULT_RECIPIENTS',
        subject: 'ParaBank tests: ${BUILD_STATUS} (build ${BUILD_NUMBER})',
        mimeType: 'text/html',
        attachmentsPattern: 'playwright-report/index.html',
        body: '''
          <div style="font-family: Segoe UI, Arial, sans-serif; font-size: 15px; color: #1c2430;">
            <h2 style="margin: 0 0 12px;">ParaBank tests: ${BUILD_STATUS}</h2>
            <table cellpadding="8" style="border-collapse: collapse; border: 1px solid #d9dee6;">
              <tr><td>Tests run</td><td><b>${TEST_COUNTS,var="total"}</b></td></tr>
              <tr><td>Passed</td><td style="color: #1b6e3c;"><b>${TEST_COUNTS,var="pass"}</b></td></tr>
              <tr><td>Failed</td><td style="color: #a32020;"><b>${TEST_COUNTS,var="fail"}</b></td></tr>
              <tr><td>Duration</td><td>${BUILD_DURATION}</td></tr>
            </table>
            <h3 style="margin: 20px 0 8px;">Failed tests</h3>
            <pre style="font-family: Consolas, monospace; font-size: 13px; white-space: pre-wrap;">${FAILED_TESTS,showStack=false,showMessage=false}</pre>
            <p>"Unstable" means that the tests ran and some failed. "Failure" means that they could not run.</p>
            <p>The attached report lists every test and its error. Screenshots and videos are in Jenkins, on the test computer only:
              <a href="${BUILD_URL}">build ${BUILD_NUMBER}</a>.</p>
          </div>
        '''
      )
    }
  }
}
