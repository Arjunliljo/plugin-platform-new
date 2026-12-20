# 4. Where the demo runs on AWS

Status: accepted

## Context

The brief asks for static hosting for the shell and one AWS runtime for the API. The demo should cost little and be easy to delete.

## Options for the API

| Option                               | For                                         | Against                                                                                                               |
| ------------------------------------ | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **A. App Runner**                    | Least work                                  | [No longer open to new customers](https://docs.aws.amazon.com/apprunner/latest/dg/apprunner-availability-change.html) |
| **B. ECS**                           | Containers, the usual choice for production | Needs a load balancer, which costs more than the server itself                                                        |
| **C. Elastic Beanstalk, one server** | No load balancer, AWS manages Node.js       | A short break during each deployment                                                                                  |

## Decision

Option C, behind CloudFront. One address serves the React files from S3 and passes `/api/*` on to Beanstalk. So there is no CORS, no certificate to manage and no API address in the frontend.

## What we give up

- The API is away for a moment during a deployment.
- CloudFront talks to the server over HTTP, and the server can be reached directly. In production, a load balancer with a certificate would be in between.
