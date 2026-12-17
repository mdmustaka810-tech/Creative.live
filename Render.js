# Troubleshooting Your Deploy — Resolve issues deploying and running on Render.

> For the complete documentation index, see [llms.txt](https://render.com/llms.txt).

If your Render service fails to build, deploy, or run, follow this guide to help resolve the issue.

*Always start with the [first three steps](<https://render.com/docs/troubleshooting-deploys.md#first-three-steps>) below.* They'll help you identify your issue's root cause, along with the issue type:

| Issue type | Description |
| --- | --- |
| *Build issue* | These issues occur while Render is building a new version of your service, _before_ it's deployed. |
| *Runtime issue* | These issues occur while your deployed service is starting up or actively running. |

If your issue isn't covered in the sections below, we also recommend consulting your coding agent, searching the web, or asking in Render's official [Discord community](<https://render.com/discord>).

## First three steps

### 1. Check the logs

*Start every investigation by checking your service's logs.* Do so in any of the following ways:

**Tab: Dashboard**

#### Render Dashboard

Service logs are available in the [Render Dashboard](https://dashboard.render.com):

- If a particular deploy fails, view its logs by selecting that deploy from your service's *Deploys* page:

  [image: Selecting a deploy to view logs]

- If a running service encounters an issue, open its *Logs* page to view, search, and filter runtime logs:

  [image: Error logs in the Render Dashboard log explorer]

Start by filtering for log lines with `level: error` to help identify the most likely cause.

For more details, see [Logs in the Render Dashboard](<https://render.com/docs/logging.md>).

**Tab: MCP server**

#### Render MCP server

The [Render MCP server](<https://render.com/docs/mcp-server.md>) provides tools for fetching and filtering service logs. After you connect your coding agent (Codex, Claude Code, etc.), it can use these tools to rapidly diagnose a wide range of common issues.

**Tab: CLI**

#### Render CLI

Use the Render CLI's [`logs`](<https://render.com/docs/cli-reference.md#logs>) command to view logs for your service.

- *For interactive mode,* run the command without options to select your service from a menu and apply filters:

    ```shell
    render logs
    ```

- *For non-interactive mode,* provide your service's ID with the `--resources` option:

    ```shell
    render logs --resources srv-abc123 --tail
    ```

    You can filter results by time, log level, text, and other attributes. For example, this command finds error-level logs from a specific time range:

    ```shell
    render logs --resources srv-abc123 --level error --start 2026-10-08T00:00:00Z --end 2026-10-08T01:00:00Z
    ```

For all supported options, see the [Render CLI reference](<https://render.com/docs/cli-reference.md#logs>).

If you spot any error-level logs, proceed to the section that most closely matches the issue based on the error's details. You can also provide these details to your coding agent for help diagnosing the issue.

### 2. Check the metrics

Render provides a variety of performance metrics for your service. In the event of a performance issue, these metrics can help identify the root cause and when it started.

**Tab: Dashboard**

#### Render Dashboard

Open your service's *Metrics* page in the [Render Dashboard](https://dashboard.render.com) to view metrics related to CPU/RAM usage, incoming requests, and more:

[image: CPU usage graph on a service's Metrics page in the Render Dashboard]

For details, see [Service Metrics](<https://render.com/docs/service-metrics.md>).

**Tab: MCP server**

#### Render MCP server

The [Render MCP server](<https://render.com/docs/mcp-server.md>) provides a tool for fetching service metrics. After you connect your coding agent (Codex, Claude Code, etc.), it can use this tool to rapidly diagnose a wide range of common issues.

If you observe a spike in a particular metric (such as CPU/RAM usage or incoming requests), proceed to the section below that most closely matches the issue.

It's also helpful to cross-reference your metrics with your [logs](<https://render.com/docs/troubleshooting-deploys.md#1-check-the-logs>) and your recent deploy activity to determine whether the issue coincides with a recent change.

### 3. Check the event history

Your service's *Events* page in the [Render Dashboard](https://dashboard.render.com) can help you view issue patterns across multiple deploys. This page displays a timeline of significant activity, such as deploy failures, instance restarts, and maintenance:

  [image: The Events page in the Render dashboard]

## Build issues

Build issues occur while Render is building a new version of your service, _before_ that version is deployed. These issues usually arise during the execution of your service's build command.

If your application builds correctly on your local machine but fails to build on Render, it's almost always due to one of the issues below.

### Wrong language runtime

While creating a service, you choose the [native runtime](<https://render.com/docs/language-support.md>) that corresponds to your app's language (such as Node or Python). Render also provides Docker-specific runtimes for [building from a Dockerfile](<https://render.com/docs/docker.md#building-from-a-dockerfile>) or [pulling a prebuilt image](<https://render.com/docs/deploying-an-image.md>).

1. Check your service's runtime from the service's page in the [Render Dashboard](https://dashboard.render.com).
2. If your service is using the wrong runtime for its language, change its runtime with [these steps](<https://render.com/docs/native-runtimes.md#changing-a-services-runtime>).

### Mismatched versions

Render and your local machine might be using different versions of your app's programming language or dependencies:

------

##### Language version

Render sets a default [language version](<https://render.com/docs/language-support.md#set-your-language-version>) for each native runtime. *This default likely differs from the exact language version you use locally.*

For all native runtimes besides Go, you can specify an exact language version to use. See details for each runtime:

- [Node.js](<https://render.com/docs/node-version.md>)
- [Python](<https://render.com/docs/python-version.md>)
- [Ruby](<https://render.com/docs/ruby-version.md>)
- [Elixir/Erlang](<https://render.com/docs/elixir-erlang-versions.md>)
- [Rust](<https://render.com/docs/rust-toolchain.md>)

##### Dependency versions

Render might be using a different version of your app's dependencies than you use locally.

Perform a fresh install of your project on your local machine to confirm that you're using exactly the dependency versions specified in your repository (such as in your `package-lock.json` file).

------

### Invalid or missing configuration

As part of creating a Render service, you apply a variety of configuration settings, including:

- The commands Render uses to build and start your app
- The values of environment variables your app reads both during builds and at runtime

Your service can fail to build if it's missing any required configuration, or if its configuration is invalid. Common examples include:

------

##### Invalid build command

Make sure the build command matches the command you use to build your app locally. Common examples include:

- `npm install` (Node.js)
- `pip install -r requirements.txt` (Python)

##### Invalid pre-deploy command

If you've set a pre-deploy command, make sure it's valid as well. Common examples include:

- `bundle exec rails db:migrate` (Ruby)
- `python manage.py migrate` (Python)

##### Invalid Git provider credentials

If your Git provider credentials are expired or otherwise invalid, Render can't access your repository to pull the latest version of your app.

Verify your [Git deployment credentials](<https://render.com/docs/git-provider.md#setup>). If they're missing or no longer valid, replace them.

##### Missing or incorrect environment variables

On your local machine, your app might read environment variables from a `.env` file. On Render, you instead set these environment variables on your service's *Environment* page in the [Render Dashboard](https://dashboard.render.com). Make sure that page reflects all of the environment variables your app needs to build and start successfully.

If you're using Blueprints, you can also add environment variables to your service's Blueprint file. *Do not hardcode sensitive values in your Blueprint file.*

##### Missing build tool

Any tool invoked by your build command must be available in Render's build environment. For a list of available and commonly used tools, see [Tools and utilities](<https://render.com/docs/native-runtimes.md#tools-and-utilities>).

If the build environment doesn't include a tool or dependency your app needs, you can install it as a preliminary step in your build command.

------

### Common error messages

#### Missing resources

These errors occur when Render can't locate a file or dependency your app requires:

------

##### `Module Not Found` or `ModuleNotFoundError`

Usually indicates one of the following:

- A referenced dependency was not found (e.g., in your `package.json` or `requirements.txt` file).
- A referenced file (such as `app.js` or `app.py`) was not found at a specified location.
- If you're developing on Windows or another platform with a case-insensitive filesystem, make sure that all file paths, names, and extensions are cased correctly.
  - You might need to check the contents of your Git repo directly.

------

#### Incompatibility errors

These errors occur when your app's language version is incompatible with its code or dependencies:

| Error | Description |
| --- | --- |
| `SyntaxError: Unexpected token '??='` | The app's Node.js version doesn't support the indicated operator or method. |
| `The engine "node" is incompatible with this module. Expected version…` | The app's Node.js version doesn't work with the specified module. |
| `requires Python >= 3.8` | A dependency isn't compatible with the app's Python version. |

#### Build process errors

The following errors can also cause your build to fail:

| Error | Description |
| --- | --- |
| `Build Minutes Exhausted` | Your workspace used all of its monthly build pipeline minutes. To resume builds, [raise your spend limit](<https://render.com/docs/build-pipeline.md#running-out-of-minutes>) or wait for next month's refresh. |
| `Out of memory` | Your build exceeded its available memory. For details on memory limits while building, see [Pipeline tiers](<https://render.com/docs/build-pipeline.md#pipeline-tiers>). |
| `Exited with status <N>` | Your application exited or crashed while building. See the [exit code](<https://render.com/docs/troubleshooting-deploys.md#exit-codes>) to identify the cause. |
| `Timed out` | Your build did not finish within the allowed time. Check your logs for slow dependency installation, network requests, or stalled commands. |

## Runtime issues

These issues occur while a deployed service is starting up or actively running.

### Startup failures

These are errors that occur while Render is starting up a newly deployed instance of your service, preventing it from going live.

------

##### Invalid start command

Make sure your start command is valid. This usually matches the command you use to start your app locally. Common examples include:

- `npm start` (Node.js)
- `gunicorn myapp:app` (Python)

##### Missing Dockerfile `CMD` or `ENTRYPOINT`

If you're [building from a Dockerfile](<https://render.com/docs/docker.md#building-from-a-dockerfile>), make sure that your Dockerfile includes the `CMD` or `ENTRYPOINT` directive (or both).

If you omit both of these directives, your deploy might appear to hang in the [Render Dashboard](https://dashboard.render.com).

##### Misconfigured health checks

For web and private services, a new instance only starts receiving requests after it starts up successfully _and_ passes health checks.

For details, see [Health check errors](<https://render.com/docs/troubleshooting-deploys.md#health-check-errors>).

##### `Port scan timeout reached`

Render failed to detect at least one open port on your service's host before its scan timed out. This error is specific to web services and private services.

Common causes include:

- Your service does not bind to any ports.
  - If your service _intentionally_ does not bind to any ports, create a background worker instead of a web service or private service.
- Your web service binds to the wrong [host and port](<https://render.com/docs/web-services.md#port-binding>).
  - Bind your HTTP server to `0.0.0.0` and the port specified by the `PORT` environment variable (defaults to `10000`).
  - Render doesn't support IPv6 addresses.
- Render's port scan timed out before your service started listening on a port.
  - Keep your start command simple and defer any non-essential work until _after_ your server starts listening.
  - Make sure to bind your [host and port](<https://render.com/docs/web-services.md#port-binding>) as early as possible in your application code.
- Your service has conflicting port bindings.
  - If your start command creates a server listening on a port, don't start _another_ listener in your application code.

##### `Out of memory`

Your instance ran out of memory during startup. See [Memory exhaustion](<https://render.com/docs/troubleshooting-deploys.md#memory-exhaustion>).

##### `Exited with status <N>`

Your application exited or crashed during startup.

See the [exit code](<https://render.com/docs/troubleshooting-deploys.md#exit-codes>) to identify the cause.

##### `Timed out`

Your instance was not ready before the deploy timed out. Common causes include:

- Slow or blocking database queries or third-party API calls.
- Slow or failing custom health checks.
- [CPU exhaustion](<https://render.com/docs/troubleshooting-deploys.md#cpu-exhaustion>), which can slow your service's startup.

##### `Image Pull Failed`

Render couldn't pull your image from the external registry. For details, see [Image pull failures](<https://render.com/docs/deploying-an-image.md#image-pull-failures>).

------

### Instance failures

An `Instance Failed` event occurs when your service's application exits unexpectedly, or when Render restarts it after repeated health check failures. Render automatically manages the instance lifecycle. Avoid manually terminating or restarting a failed instance as part of troubleshooting.

If your application exits unexpectedly, the event might include an [exit code](<https://render.com/docs/troubleshooting-deploys.md#exit-codes>) to help identify the cause.

If your service restarts due to health check failures, the event can include `connection refused` or `i/o timeout` errors. To determine the cause of the error:

- [Check your logs](<https://render.com/docs/troubleshooting-deploys.md#1-check-the-logs>) before the failure for crashes, timeouts, or API and database errors.
- [Check your service metrics](<https://render.com/docs/service-metrics.md>) to ensure you're not experiencing [memory](<https://render.com/docs/troubleshooting-deploys.md#memory-exhaustion>) or [CPU exhaustion](<https://render.com/docs/troubleshooting-deploys.md#cpu-exhaustion>).

#### Maximizing service availability

A properly configured service can remain responsive even while experiencing intermittent issues. Read [Best Practices for Maximizing Uptime](<https://render.com/docs/uptime-best-practices.md>) for guidance on instance scaling, retry logic, and other strategies for maintaining availability.

### Health check errors

Render sends periodic health checks to web and private service instances to confirm they're healthy and able to receive traffic.

By default, health checks are TCP socket probes to one of your service's open ports. Web services can optionally add [custom HTTP health checks](<https://render.com/docs/health-checks.md#http-health-checks-web-services-only>) to verify application-level readiness.

Render performs health checks as part of the deploy process and as part of the ongoing operation of a live service:

- *During a deploy*, failed health checks prevent new instances from going live. See [Startup failures](<https://render.com/docs/troubleshooting-deploys.md#startup-failures>).
- *On a live service*, repeated health check failures trigger an automatic restart. See [Instance failures](<https://render.com/docs/troubleshooting-deploys.md#instance-failures>).

For details on how Render responds to failed health checks on new deploys vs. actively running services, see [Handling failures](<https://render.com/docs/health-checks.md#handling-failures>).

#### HTTP health check failures

A custom HTTP health check can fail during startup or while running, emitting an event with one of the following errors:

| Error | Description |
| --- | --- |
| `HTTP health check failed (timed out after 5 seconds)` | Your health check timed out. Check your instance's CPU and RAM usage to confirm you're not experiencing [memory](<https://render.com/docs/troubleshooting-deploys.md#memory-exhaustion>) or [CPU exhaustion](<https://render.com/docs/troubleshooting-deploys.md#cpu-exhaustion>). We recommend a simple health check, such as a basic database query, to avoid the check itself timing out. |
| `HTTP health check failed with status code <N>` | Your health check endpoint returned a status code outside the `2xx` to `3xx` range. Send a request to the endpoint and confirm the returned status code is healthy. Check your logs to see if there are [HTTP error codes](<https://render.com/docs/troubleshooting-deploys.md#http-error-codes>). |

If you can't isolate your HTTP health check's repeated failures, consider temporarily removing it to keep your instances running. Render then falls back to the default TCP check.

### Instance evictions

Render might automatically evict and replace instances that are unhealthy, or whose underlying infrastructure is unhealthy. A replacement instance spins up on its own and typically requires no action.

Repeated instance evictions can indicate that your service is exceeding the storage limit of its ephemeral filesystem. In this case, you can attach a [persistent disk](<https://render.com/docs/disks.md>) to increase available storage or write to a separate datastore, such as [Render Postgres](<https://render.com/docs/postgresql-creating-connecting.md>).

### Memory exhaustion

When your service runs out of available memory while deploying or running, it can emit an event including an `Out of memory` (OOM) error.

An especially abrupt crash from a sudden memory spike might not appear in your [service metrics](<https://render.com/docs/service-metrics.md>).

Common causes of memory exhaustion include:

| Issue | Description |
| --- | --- |
| Increased traffic | If your instance's memory usage spikes with increases in inbound traffic, consider [scaling](<https://render.com/docs/scaling.md>) your service. |
| Memory leak | Memory usage that climbs steadily until the instance crashes typically indicates a leak. Memory leaks are usually caused by a code or configuration issue. If the pattern started after a specific deploy, try [rolling back](<https://render.com/docs/rollbacks.md>) to a version from before the issue started. |
| `WEB_CONCURRENCY` is too high (Python or Ruby) | Render can set a default `WEB_CONCURRENCY` environment variable based on your instance's available CPU. If the default concurrency is too high for your app, your instance might run out of memory. Set a lower concurrency to reduce memory pressure. |
| JVM-based apps deployed via [Docker](<https://render.com/docs/docker.md>) | By default, apps written in Java, Kotlin, and Scala are memory-intensive. We recommend upgrading your service to the `1c-2g` compute plan or higher. |
| Node.js AI workflow tools | To
