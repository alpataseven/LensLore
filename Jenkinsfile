// LensLore test pipeline: API and mobile (Appium) suites.
// Runs on the Windows machine where Jenkins is installed; all steps go through the ci/*.ps1 scripts.
// Parameters are read by the scripts as environment variables, so they are never interpolated into Groovy.
pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        timeout(time: 45, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '20'))
        timestamps()
    }

    triggers {
        // Checks GitHub every 5 minutes and starts a build when there is a new commit.
        pollSCM('H/5 * * * *')
    }

    parameters {
        booleanParam(name: 'RUN_API', defaultValue: true, description: 'Run the API tests')
        booleanParam(name: 'RUN_MOBILE', defaultValue: true, description: 'Run the mobile tests (needs a connected phone)')
        string(name: 'MOBILE_TAGS', defaultValue: '', description: 'Gauge tag filter for the mobile tests, e.g. login & !success_login (empty = all)')
        string(name: 'ANDROID_UDID', defaultValue: '', description: 'adb device id, e.g. 192.168.1.35:5555 (empty = first device)')
        string(name: 'APK_PATH', defaultValue: '', description: 'Full path of an APK to install first (empty = use the app already on the phone)')
    }

    environment {
        AUTOMATION_DIR = 'lenslore_Automation'
        PYTHONIOENCODING = 'utf-8'
    }

    stages {
        stage('Hazirlik') {
            steps {
                dir(env.AUTOMATION_DIR) {
                    powershell '& ./ci/setup.ps1; exit $LASTEXITCODE'
                }
            }
        }

        stage('Servisler') {
            when { expression { params.RUN_API || params.RUN_MOBILE } }
            steps {
                dir(env.AUTOMATION_DIR) {
                    powershell '''
                        if ($env:RUN_MOBILE -eq 'true') { & ./ci/start-services.ps1 -Backend -Appium }
                        else { & ./ci/start-services.ps1 -Backend }
                        exit $LASTEXITCODE
                    '''
                }
            }
        }

        stage('API Testleri') {
            when { expression { params.RUN_API } }
            steps {
                dir(env.AUTOMATION_DIR) {
                    catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') {
                        powershell '& ./ci/run-gauge.ps1 -Suite api; exit $LASTEXITCODE'
                    }
                }
            }
        }

        stage('Mobil Testler') {
            when { expression { params.RUN_MOBILE } }
            steps {
                dir(env.AUTOMATION_DIR) {
                    script {
                        def deviceStatus = powershell(returnStatus: true, script: '& ./ci/prepare-device.ps1; exit $LASTEXITCODE')
                        if (deviceStatus == 2) {
                            unstable('Bagli Android cihaz bulunamadi, mobil testler atlandi.')
                        } else if (deviceStatus != 0) {
                            error("Cihaz hazirlanamadi (cikis kodu ${deviceStatus}).")
                        } else {
                            catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') {
                                withCredentials([usernamePassword(credentialsId: 'lenslore-test-user',
                                                                  usernameVariable: 'TEST_USERNAME',
                                                                  passwordVariable: 'TEST_PASSWORD')]) {
                                    powershell '& ./ci/run-gauge.ps1 -Suite mobile -Tags $env:MOBILE_TAGS; exit $LASTEXITCODE'
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    post {
        always {
            dir(env.AUTOMATION_DIR) {
                powershell '& ./ci/stop-services.ps1; exit 0'
            }
            junit(testResults: 'lenslore_Automation/reports/*/xml-report/*.xml', allowEmptyResults: true)
            archiveArtifacts(artifacts: 'lenslore_Automation/reports/**, lenslore_Automation/logs/**', allowEmptyArchive: true)
        }
    }
}
