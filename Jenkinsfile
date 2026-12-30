// Declarative pipeline for Windows and Linux Jenkins agents.
def runCommand(String command) {
    if (isUnix()) {
        sh command
    } else {
        bat command
    }
}

pipeline {
    agent any
    tools {
        nodejs 'NodeJS-22'
    }
    options {
        skipDefaultCheckout(true)
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '15'))
        timeout(time: 30, unit: 'MINUTES')
    }
    parameters {
        choice(name: 'BROWSER', choices: ['chromium', 'firefox', 'webkit', 'all'],
               description: 'Desktop browser project')
        choice(name: 'SUITE', choices: ['public', 'all', 'smoke', 'regression'],
               description: 'Public requires no credentials; other suites require a dedicated account')
        string(name: 'BASE_URL', defaultValue: 'https://automationexercise.com/',
               description: 'Test environment URL')
        string(name: 'WORKERS', defaultValue: '1',
               description: 'Parallel worker count; start with 1 in CI')
        booleanParam(name: 'INSTALL_OS_DEPS', defaultValue: false,
                     description: 'Linux only: install OS browser packages if agent has permission')
    }
    environment {
        CI = 'true'
        HEADLESS = 'true'
    }
    stages {
        stage('Checkout') {
            steps {
                deleteDir()
                checkout scm
            }
        }
        stage('Install Dependencies') {
            steps {
                runCommand('node --version')
                runCommand('npm --version')
                runCommand('npm ci')
            }
        }
        stage('Type Check') {
            steps {
                runCommand('npm run typecheck')
            }
        }
        stage('Install Browsers') {
            steps {
                script {
                    if (!(params.BROWSER in ['chromium', 'firefox', 'webkit', 'all'])) {
                        error('Unsupported browser')
                    }
                    def browser = params.BROWSER == 'all' ? '' : ' ' + params.BROWSER
                    def deps = isUnix() && params.INSTALL_OS_DEPS ? ' --with-deps' : ''
                    runCommand('npx --no-install playwright install' + deps + browser)
                }
            }
        }
        stage('Execute Tests') {
            steps {
                script {
                    def suiteArgs = [
                        'public': ' --grep @public',
                        'all': '',
                        'smoke': ' --grep @smoke',
                        'regression': ' --grep @regression'
                    ]
                    if (!suiteArgs.containsKey(params.SUITE)) {
                        error('Unsupported suite')
                    }
                    if (!(params.WORKERS ==~ /[1-9][0-9]*/)) {
                        error('WORKERS must be a positive integer')
                    }
                    def project = params.BROWSER == 'all' ? '' : ' --project=' + params.BROWSER
                    def command = 'npx --no-install playwright test' + project + suiteArgs[params.SUITE]
                    withEnv(['BASE_URL=' + params.BASE_URL, 'WORKERS=' + params.WORKERS]) {
                        if (params.SUITE == 'public') {
                            runCommand(command)
                        } else {
                            withCredentials([usernamePassword(
                                credentialsId: 'playwright-test-account',
                                usernameVariable: 'TEST_EMAIL',
                                passwordVariable: 'TEST_PASSWORD'
                            )]) {
                                runCommand(command)
                            }
                        }
                    }
                }
            }
        }
    }
    post {
        always {
            junit testResults: 'test-results/junit.xml', allowEmptyResults: true
            publishHTML(target: [
                allowMissing: true,
                alwaysLinkToLastBuild: true,
                keepAll: true,
                reportDir: 'playwright-report',
                reportFiles: 'index.html',
                reportName: 'Playwright HTML Report'
            ])
            archiveArtifacts artifacts: 'playwright-report/**,test-results/**',
                             allowEmptyArchive: true
        }
    }
}
