//slack 
slack_channel=''
slack_teamDomain= ''
slack_token_cred_id =''

dev_bucket_name= '' 
dev_cloudfront_id= ''
dev_portal_url= ''
dev_bucket_region= ''

stage_bucket_name= '' 
stage_cloudfront_id= ''
stage_portal_url= ''
stage_bucket_region= ''

prod_bucket_name= ''
prod_cloudfront_id= ''
prod_portal_url= ''
prod_bucket_region= ''

build_directory= 'build'

def icons = [":heavy_check_mark:",":star-struck:",":tada:",":heart_eyes_cat:",":man_dancing:",":dancer:",":beer:"]
def randomIndex = (new Random()).nextInt(icons.size())
pipeline{
    agent{
        docker{
            image 'public.ecr.aws/t6g5d7d1/node:node18'
            label 'node'
        }
    }
    options {
      //discard after number of specified builds
      buildDiscarder(logRotator(numToKeepStr: "10"))
      disableConcurrentBuilds()
    //   timestamps()
    }                 
    stages{
        stage('Init')
        {
             steps {
                script {
                    lastCommitInfo = sh(script: "git log -1", returnStdout: true).trim()
                    commitContainsSkip = sh(script: "git log -1 | grep 'skip ci'", returnStatus: true)
                    slackMessage = "*${env.JOB_NAME}* *${env.BRANCH_NAME}* received a new commit. \nHere is commmit info: ${lastCommitInfo}\n*Console Output*: <${BUILD_URL}/console | (Open)>"
                    //send slack notification of new commit
                    slack_send(slackMessage)
                    //if commit message contains skip ci
                    if(commitContainsSkip == 0) {
                        skippingText = " Skipping Build for *${env.BRANCH_NAME}* branch."
                        env.shouldBuild = false
                        currentBuild.result = 'ABORTED'
                        slack_send(skippingText,"warning")
                        error('BUILD SKIPPED')
                    }
                }
            }//step end
        }
        stage('Install')
        {
            steps{
                slack_send("Installing neccessary modules.[npm install]")
                sh 'npm install  --no-optional'
            }
        }
        stage('Development Build'){
             when{
                   branch 'development'
            }//when
                steps{
                    slack_send("Building for development branch.") 
                    sh 'npm run build:development'
                    slack_send("Uploading *development* build to S3.")
                    withAWS(credentials: 'AWS-NON-PROD-KEY-FE', region: "${dev_bucket_region}") {  
                    sh "aws s3 sync ${build_directory} s3://${dev_bucket_name}  --delete --exclude '*.svg' --exclude '*.jpg' --exclude '*.chunk.*' --exclude '*main.*.*' --cache-control 'public,max-age=86400'"
                    sh "aws s3 sync ${build_directory} s3://${dev_bucket_name}  --delete --exclude '*' --include '*.jpg' --content-type 'image/jpeg' --cache-control 'public,max-age=86400'"
                    sh "aws s3 sync ${build_directory} s3://${dev_bucket_name}  --delete --exclude '*' --include '*.svg' --content-type 'image/svg+xml' --cache-control 'public,max-age=86400'"
                    sh "aws s3 sync ${build_directory} s3://${dev_bucket_name}  --delete --exclude '*' --include '*.chunk.*' --include '*main.*.*' --cache-control 'public,max-age=31536000'"
                    slack_send("Invalidating Cloudfront.")
                    cfInvalidate(distribution:"${dev_cloudfront_id}", paths:['/*'], waitForCompletion: true)
                    slack_send("Uploading Completed.\nWeb URL: ${dev_portal_url}")
                    }
                }
        }//development build       

        stage('Staging Build'){
             when{
                   branch 'staging'
            }//when
                steps{
                    slack_send("Building for development branch.") 
                    sh 'npm run build:staging'
                    slack_send("Uploading *development* build to S3.")
                    withAWS(credentials: 'AWS-NON-PROD-KEY-FE', region: "${stage_bucket_region}") {  
                    sh "aws s3 sync ${build_directory} s3://${stage_bucket_name}  --delete --exclude '*.svg' --exclude '*.jpg' --exclude '*.chunk.*' --exclude '*main.*.*' --cache-control 'public,max-age=86400'"
                    sh "aws s3 sync ${build_directory} s3://${stage_bucket_name}  --delete --exclude '*' --include '*.jpg' --content-type 'image/jpeg' --cache-control 'public,max-age=86400'"
                    sh "aws s3 sync ${build_directory} s3://${stage_bucket_name}  --delete --exclude '*' --include '*.svg' --content-type 'image/svg+xml' --cache-control 'public,max-age=86400'"
                    sh "aws s3 sync ${build_directory} s3://${stage_bucket_name}  --delete --exclude '*' --include '*.chunk.*' --include '*main.*.*' --cache-control 'public,max-age=31536000'"
                    slack_send("Invalidating Cloudfront.")
                    cfInvalidate(distribution:"${stage_cloudfront_id}", paths:['/*'], waitForCompletion: true)
                    slack_send("Uploading Completed.\nWeb URL: ${stage_portal_url}")
                    }
                }
        }//development build    

        stage('Production Build'){
             when{
                   branch 'master'
            }//when
                steps{
                    slack_send("Building for Production branch.") 
                    sh 'npm run build:production'
                    slack_send("Uploading *Production* build to S3.")
                    withAWS(credentials: 'AWS-PROD-KEY-FE', region: "${prod_bucket_region}") {
                    sh "aws s3 sync ${build_directory} s3://${prod_bucket_name}  --delete --exclude '*.svg' --exclude '*.jpg' --exclude '*.chunk.*' --exclude '*main.*.*' --cache-control 'public,max-age=86400'"
                    sh "aws s3 sync ${build_directory} s3://${prod_bucket_name}  --delete --exclude '*' --include '*.jpg' --content-type 'image/jpeg' --cache-control 'public,max-age=86400'"
                    sh "aws s3 sync ${build_directory} s3://${prod_bucket_name}  --delete --exclude '*' --include '*.svg' --content-type 'image/svg+xml' --cache-control 'public,max-age=86400'"
                    sh "aws s3 sync ${build_directory} s3://${prod_bucket_name}  --delete --exclude '*' --include '*.chunk.*' --include '*main.*.*' --cache-control 'public,max-age=31536000'"
                    slack_send("Invalidating Cloudfront.")
                    cfInvalidate(distribution:"${prod_cloudfront_id}", paths:['/*'], waitForCompletion: true)
                    slack_send("Uploading Completed.\nWeb URL: ${prod_portal_url}")
                    }
                }
        }//Production build
    }//stages
    post {
        always {
            sh "chmod -R 777 ."
            deleteDir() 
        }
        success {
            slack_send("Build Completed Successfully.${icons[randomIndex]}","#0066ff")
        }
        aborted{
            slack_send("Jenkins build Skipped/Aborted.","warning")
        }
        failure {
            slack_send("*${env.BRANCH_NAME}* Something went wrong.Build failed. Check here: Console Output*: <${BUILD_URL}/console | (Open)>","danger")
        }
    }//post
}
//change channel name
def slack_send(slackMessage,messageColor="good")
{
    slackSend channel: slack_channel , color: messageColor, message: slackMessage
}