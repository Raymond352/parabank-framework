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
    }
  }
}
