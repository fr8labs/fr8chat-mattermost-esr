pipeline {
    agent any

    parameters {
        string(
            name: 'MATTERMOST_TAG',
            defaultValue: 'v11.7.18',
            description: 'Upstream Mattermost Extended Support Release (ESR) git tag to compile (e.g. v11.7.18)'
        )
    }

    options {
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '15', artifactNumToKeepStr: '5'))
    }

    environment {
        BUILDER_IMAGE = 'fr8chat-mm-builder:go1.26.10-node24.11'
        HOST_CACHE_DIR = '/var/tmp/fr8chat-mm-build-cache'
    }

    stages {
        stage('Validate Parameters') {
            steps {
                sh '''
                    set -eu
                    echo "Building Fr8Chat Team Edition from upstream tag: ${MATTERMOST_TAG}"
                    case "${MATTERMOST_TAG}" in
                        v[0-9]*.[0-9]*.[0-9]*) ;;
                        *) echo "Invalid MATTERMOST_TAG: ${MATTERMOST_TAG}" >&2; exit 1 ;;
                    esac
                    mkdir -p "${HOST_CACHE_DIR}"
                '''
            }
        }

        stage('Build Toolchain Container') {
            steps {
                sh '''
                    set -eu
                    docker build -t "${BUILDER_IMAGE}" -f Dockerfile.builder .
                '''
            }
        }

        stage('Compile & Package Patched ESR') {
            steps {
                sh '''
                    set -eu
                    chmod +x scripts/build.sh
                    docker run --rm \
                        -u "$(id -u):$(id -g)" \
                        -e MATTERMOST_TAG="${MATTERMOST_TAG}" \
                        -e CACHE_ROOT="/cache" \
                        -v "${WORKSPACE}:/workspace" \
                        -v "${HOST_CACHE_DIR}:/cache" \
                        -w /workspace \
                        "${BUILDER_IMAGE}" \
                        ./scripts/build.sh
                '''
            }
        }

        stage('Verify Checksums & Archive') {
            steps {
                sh '''
                    set -eu
                    cd artifacts
                    sha256sum -c SHA256SUMS.txt
                    cat BUILD_MANIFEST.json
                    ls -lh
                '''
                archiveArtifacts artifacts: 'artifacts/*', fingerprint: true, onlyIfSuccessful: true
            }
        }
    }
}
