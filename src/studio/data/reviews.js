import {findingById} from './findings.js';

// Regression criteria for reading the public fixes. The page models expected
// behavior without running a product, issuing requests or collecting results.
const check = (name, assertion, input, expected, why) => ({name, assertion, input, expected, why});
function review(id, kind, reference, component, invariant, before, after, ...checks) {
  const source = findingById(id).evidence.find(entry => entry.kind === kind).url;
  return [id, {source, reference, component, invariant, before, after, checks}];
}

export const reviews = Object.fromEntries([
  review('CVE-2026-33017', 'Patch', 'Langflow PR #12160', 'Graph builder',
    'Publishing a flow grants visitors permission to run one saved graph. Its author still controls which components run.',
    'The public build handler accepted the same graph data as the editor. That gave two different sources of truth for the definition of a published flow.',
    'In 1.9.0 the public handler passes data=None to the builder. The builder resolves the flow ID against the database on every public run.',
    check('Graph origin', 'loaded_graph == saved_graph', 'A published flow with a saved graph G and a normal text input.', 'The builder loads G from storage. The text reaches its input component.', 'Removing the editor parameter must preserve ordinary public interactions.'),
    check('Extra field', 'builder.data == None', 'A test fixture includes a redundant data field alongside the normal input.', 'The builder still receives data=None. The saved component list stays identical.', 'This checks the argument at the handler boundary. A successful HTTP response alone cannot establish which graph ran.'),
    check('New revision', 'output.label == revision_2.label', 'The owner saves a second revision with a different output label and publishes it.', 'A new public run reflects the label from the second revision.', 'This distinguishes a database lookup from a cached or hard-coded copy of the original graph.')),

  review('CVE-2026-162896', 'Advisory', 'OAuth2 Proxy security advisory', 'Route policy',
    'A public exception applies only to the route the application will serve.',
    'Two layers could disagree about which route a request selected.',
    'Version 7.15.5 uses consistent path handling when evaluating authentication exceptions.',
    check('Public route', 'public_page.visible == true', 'A signed-out visitor opens an intentionally public page.', 'The visitor can read the public page.', 'The fix preserves the intended exception.'),
    check('Private route', 'private_page.visible == false', 'A signed-out visitor opens a protected page.', 'The gateway requires authentication.', 'A protected resource must stay behind the login check.'),
    check('Signed-in visitor', 'resource.user == session.user', 'An authorized visitor opens the same private page.', 'The application serves the page for the authenticated session.', 'An authorized request must continue to work after the upgrade.')),

  review('CVE-2026-160086', 'Advisory', 'authentik security advisory', 'Forward auth',
    'In nginx forward auth, the access decision must cover the exact resource the upstream application serves.',
    'The proxy and the authentik outpost could disagree about which resource a URL represented. A protected view could lose its login requirement.',
    'The November fixes restore access checks for affected URLs in both release branches. The regression criterion spans nginx, the outpost and the application.',
    check('Signed out', 'private_view.rendered == false', 'An anonymous browser opens a protected view in a staging application.', 'The gateway requires authentication before the application returns any private content.', 'A login page can itself return HTTP 200. The assertion is that the private view never renders.'),
    check('Path identity', 'policy(link_a) == policy(link_b)', 'Two ordinary links in the test application resolve to the same protected view.', 'Both receive the same access decision for the same user.', 'The test compares the identity of the final resource with the scope of the policy decision.'),
    check('Signed in', 'view.user == signed_in_user', 'An authenticated account has explicit access to the view.', 'The view loads under the expected identity without a redirect loop.', 'This catches a blanket denial that would also make the anonymous test pass.')),

  review('CVE-2026-135115', 'Credit', 'Samba security announcement', 'RPC identity',
    'A local RPC caller can receive system privileges only when the operating system verifies its identity.',
    'Samba used a local socket address to recognize privileged RPC clients. The address did not prove that the process at the other end had Unix UID 0.',
    'Samba checks the peer credentials for the privileged address and rejects a non-root peer. The Unix identity check happens before Samba grants a Windows system token.',
    check('Ordinary account', 'token != SYSTEM', 'The operating system identifies the local RPC peer as a regular Unix user.', 'The connection cannot acquire an NT AUTHORITY\\SYSTEM token through the privileged address.', 'The peer UID is independent of the name associated with the socket.'),
    check('System service', 'peer.uid == 0 && service.allowed', 'A legitimate system service connects through the privileged channel with verified UID 0.', 'The privileged service can complete the local RPC exchange.', 'Samba’s own services still need a trusted path for local administration.'),
    check('Server role', 'system_grants(ordinary_peer) == 0', 'Review the authorization result on both a member server and an Active Directory domain controller.', 'An ordinary peer receives no system identity on either role.', 'On a domain controller, a system token can carry authority over the directory. That changes the scope of the impact.')),

  review('CVE-2026-121991', 'Patch', 'Apache httpd · 3223ae0', 'TLS callback',
    'A TLS connection can outlive many requests. Its client certificate callbacks must never retain a reference to an expired request.',
    'mod_ssl associated a request with the longer-lived TLS connection. The request pool could be released while the connection still held its address.',
    'Apache limits the association to the access check. It clears the request reference when the check returns, before request storage can be reclaimed.',
    check('Valid certificate', 'after_check.request == null', 'A request reaches a location that requires a valid client certificate.', 'The verification callback sees the active request during the check. The association is empty after it returns.', 'The callback still needs request-specific configuration during verification.'),
    check('Denied access', 'after_denial.request == null', 'A certificate fails the location’s trust policy.', 'The request fails authorization and releases its TLS association on the error path.', 'Cleanup must hold across an early return as well as normal completion.'),
    check('Keep-alive', 'callback.request == request_2', 'Two consecutive requests use different location policies on one TLS connection.', 'The second check sees only its own request context.', 'The connection survives the first request pool. A fresh connection would hide that lifetime difference.')),

  review('CVE-2026-141404', 'Patch', 'Apache httpd · 745c92e', 'HTTP/2 stream',
    'Closing the input side of one HTTP/2 stream must release its resources while unrelated streams continue on the same connection.',
    'mod_http2 could keep processing input after the stream’s consumer had stopped. Cancellation also left paths where the peer received no reset.',
    'Apache discards input for closed streams and sends a reset when a stream is cancelled. A stream now has a defined terminal state on both sides.',
    check('Input closed', 'queued_after == queued_before', 'A stream’s input queue has closed while an input callback is still pending.', 'The callback discards the data. The queue does not grow.', 'A queue with no remaining reader cannot drain through normal consumption.'),
    check('Cancellation', 'reset.stream_id == cancelled.id', 'The server cancels a stream before completing its response.', 'The peer receives RST_STREAM for the cancelled stream.', 'The reset makes the end of that exchange visible to both endpoints.'),
    check('Sibling stream', 'sibling.response.complete == true', 'A second stream has a valid request in flight on the same connection.', 'The other response completes without waiting for the cancelled stream.', 'Multiplexing requires cancellation to stay local to a single stream ID.')),

  review('CVE-2026-129289', 'Patch', 'PHP source · c7a3015', 'FastCGI reader',
    'A FastCGI connection is reusable only after PHP has consumed the previous request’s input through a complete record boundary.',
    'Shutdown treated the existence of a php://input stream as evidence that the body had been consumed. Opening a stream and reading it to completion are different states.',
    'sapi_deactivate_module drains unread input even when a stream exists. Separately, fcgi_read_request closes a connection with a partially consumed STDIN record.',
    check('Unread body', 'body.unread_bytes == 0', 'A handler returns early after opening its input stream.', 'Request shutdown consumes the remaining body before considering reuse.', 'The stream object tracks access to input. Its existence says nothing about how many bytes remain.'),
    check('Partial record', 'partial_record => close_connection', 'At the next request boundary the FastCGI reader still has bytes outstanding in its current STDIN record.', 'The worker closes the connection and declines to read a new request on it.', 'This second check protects the framing layer even when application cleanup falls short.'),
    check('Clean reuse', 'second.input == second.body', 'Two normal requests share a persistent connection and the first consumes its full body.', 'The second request receives only its own input and the connection remains reusable.', 'The positive control distinguishes safe connection reuse from disabling persistence altogether.')),

  review('CVE-2026-115563', 'Patch', 'MCP Python SDK · PR #3398', 'OAuth provider',
    'The OAuth client must establish which authorization server it trusts before it resolves metadata or reuses a registration.',
    'Discovery could choose an authorization server independently of the saved client registration. The registration carried no enforceable link to its original issuer.',
    'The SDK computes the expected issuer before discovery and validates metadata against it. Applications using the affected providers must also configure issuer= explicitly.',
    check('Metadata', 'metadata.issuer == expected_issuer', 'Provider configuration and the authorization server metadata identify the same issuer.', 'The client accepts the metadata and continues with the configured server.', 'This tests the positive path from configured trust to discovered endpoints.'),
    check('Issuer change', 'registration_used == false', 'A fixture returns metadata whose issuer differs from the expected value.', 'The client rejects the metadata before using the registration.', 'An issuer comparison after an OAuth exchange would be too late.'),
    check('Saved client', 'client.issuer == current_issuer', 'A stored client registration belongs to a previous issuer.', 'The provider must establish a registration scoped to the current issuer before continuing.', 'An upgrade and an explicit issuer setting cover different parts of the trust decision.')),

  review('CVE-2026-104850', 'Patch', 'MCP TypeScript SDK · PR #2887', 'Client storage',
    'The issuer is part of the identity of a stored OAuth client. A client ID alone has meaning only inside its issuing server.',
    'Saved OAuth credentials could be reused after the discovered authorization server changed. Older stored records lacked the issuer needed to check that change.',
    'The SDK associates credentials with their issuer. Applications configure expectedIssuer for the affected providers and migrate or clear legacy records lacking an issuer.',
    check('Same issuer', 'saved.issuer == expectedIssuer', 'A saved registration and the provider’s expectedIssuer refer to the same server.', 'The client may reuse its registration within that issuer’s scope.', 'A persistent registration should survive an ordinary client restart.'),
    check('Changed issuer', 'previous_credentials_sent == false', 'The configured authorization server changes during a deployment migration.', 'The new server cannot receive credentials bound to the previous issuer.', 'The registration belongs to the authorization server even if the resource URL remains unchanged.'),
    check('Legacy storage', 'verified_issuer || record_cleared', 'An existing installation has a registration with no issuer field.', 'Restore the verified original issuer during migration or clear the record and register again.', 'Discovery alone cannot prove where a historical record came from.')),

  review('CVE-2026-69258', 'Patch', 'Flowise PR #6279', 'Flow runtime',
    'The server owns the internal $flow context. Workflow authors choose which individual settings a caller may change.',
    'Spreading overrideConfig into the execution configuration copied caller-supplied properties alongside the runtime’s own fields.',
    'The patch removes the spread in three construction sites. Each site assigns internal properties explicitly and keeps the permission checks for approved overrides.',
    check('Runtime context', 'context.flow_id == runtime.flow_id', 'The runtime creates a fresh execution with a known flow ID and session context.', 'Internal fields carry the values assigned by the runtime.', 'The values identify which execution a component is working on.'),
    check('Allowed field', 'setting == permitted_value', 'A workflow author enables a supported presentation setting for a component.', 'The component receives the approved value through the gated override path.', 'The fix preserves the configuration feature used by legitimate clients.'),
    check('Unexpected field', 'internal_keys == declared_keys', 'A fixture includes an extra, unrecognized display preference.', 'The preference does not appear as an internal $flow property in any of the three construction paths.', 'Consistent construction prevents one execution mode from silently extending the internal schema.')),

  review('CVE-2026-73081', 'Advisory', 'Activepieces build advisory', 'Build process',
    'A workflow step name is an identifier. The build service must keep identifiers separate from the instructions it executes.',
    'The build phase interpreted step names while preparing installation and compilation commands. This work happened on the host before the runtime sandbox existed.',
    'Activepieces validates step names against an allowlist, then launches commands with a separate argument array and shell interpretation disabled.',
    check('Identifier', 'valid(step.identifier) == true', 'A workflow contains a step with a valid identifier such as prepare_report.', 'Validation accepts the identifier and the normal build can proceed.', 'The identifier policy must preserve ordinary workflow names.'),
    check('Validation', 'child_processes_started == 0', 'A draft workflow contains a step with an empty identifier.', 'Validation stops the build before the service starts a child process.', 'This locates the decision at the first stage that uses the name.'),
    check('Process boundary', 'argv.is_array && shell == false', 'A test double records the build and installation process options.', 'Each launch has a separate executable, an argument array and shell execution disabled.', 'A structured process interface preserves argument boundaries across both phases.')),

  review('CVE-2026-73083', 'Advisory', 'Activepieces isolation advisory', 'V8 isolate',
    'Isolation starts with the first instruction in a module, including initialization code that runs before its exported function.',
    'The host used Node’s module loader to load compiled user code. Module initialization therefore ran in the host context before execution moved to the isolate.',
    'The host reads the compiled module as text. V8 evaluates it inside the isolate, where the host’s require function is unavailable.',
    check('Module load', 'host_initializations == 0', 'A fixture module declares a constant during initialization.', 'Reading the file on the host returns source text. Initialization occurs only inside V8.', 'An exported function can be isolated while its module’s top-level code still runs elsewhere.'),
    check('Host API', 'typeof require == "undefined"', 'Inspect the bindings supplied to a fresh execution context.', 'The isolate has no host require binding. A request for an unsupported built-in fails.', 'Context creation determines which capabilities the module inherits.'),
    check('Normal return', 'result == expected_string', 'A pure workflow function formats a supplied string and returns a result.', 'The string result crosses the isolate boundary through the supported return channel.', 'The positive case verifies that isolation still permits normal workflow computation.')),

  review('CVE-2026-73084', 'Patch', 'Activepieces · 8be4c8d', 'OAuth callback',
    'An OAuth callback has two jobs. It transports an opaque value and renders a page. The browser must treat the value as data throughout.',
    'The callback interpolated a response value into executable page content. The browser parsed user-specific data as part of the script source.',
    'An escaping template stores the value in a meta element. The callback also sets a Content Security Policy and X-Content-Type-Options.',
    check('Round trip', 'meta.content == original_value', 'A synthetic callback value contains ordinary text and an ampersand.', 'The value read from the meta element matches the original string after HTML parsing.', 'Escaping must preserve the exact OAuth value across the template and DOM boundary.'),
    check('Document shape', 'script_a.text == script_b.text', 'Render the same template with two different test values.', 'Only the meta content changes. Script text and the document’s element structure stay identical.', 'A structural comparison catches unintended changes that a screenshot can miss.'),
    check('Response policy', 'csp.present && nosniff.enabled', 'Inspect the headers produced by the callback response fixture.', 'Content-Security-Policy is present and X-Content-Type-Options is nosniff.', 'Response policy adds a browser-enforced constraint alongside correct encoding.')),

  review('CVE-2026-53923', 'Patch', 'vLLM PR #44971', 'GPU dispatch',
    'The count passed to a GPU kernel must describe the full output tensor. Every element returned to a caller needs a defined value.',
    'A 32-bit element count could diverge from the tensor’s actual size. Output allocated without initialization gave unwritten elements no defined value.',
    'The patch widens the count typedef, 18 dequantization signatures and kernel index arithmetic to 64 bits. Four output allocation sites also initialize tensors to zero.',
    check('Type continuity', 'count_bits == index_bits == 64', 'Compare the count type in the dispatcher, function signatures and device index expressions.', 'The element count retains 64-bit precision from dispatch through index arithmetic.', 'A wide function parameter cannot recover precision lost earlier in a narrower intermediate.'),
    check('Output ownership', 'nonzero_count(output) == 0', 'Inspect each output tensor immediately after allocation in a small test fixture.', 'All four affected paths start with zero-filled output.', 'Initialization gives every element a defined value before the kernel writes its result.'),
    check('Numerical parity', 'allclose(output, reference, tol)', 'Compare a small known tensor with a trusted reference dequantization.', 'The output shape matches the reference and values agree within the data type’s tolerance.', 'Zero initialization alone could hide missing work. Numerical parity checks the actual computation.')),

  review('CVE-2026-32628', 'Patch', 'AnythingLLM · 334ce05', 'SQL driver',
    'An agent can choose a table to inspect. The database connector controls the SQL statement used to look it up.',
    'The MySQL, PostgreSQL and SQL Server connectors concatenated a table name into the text of a catalog query.',
    'The three connectors use bound values for their catalog predicates. The patch also parameterizes the query that lists tables.',
    check('Schema lookup', 'bindings.table_name == "reports"', 'Ask the connector for metadata about a known reports table in a test catalog.', 'The driver receives a fixed query with reports bound separately as a value.', 'The table name here is a comparison value in a metadata query, so the driver can bind it.'),
    check('Empty result', 'rows == [] && statement == template', 'Select a table absent from the test catalog.', 'The lookup returns no matching columns and the query text remains unchanged.', 'The selected value should change the result set without changing the structure of the query.'),
    check('Driver parity', 'all_drivers_use_bound_values', 'Compare recorded driver calls for table listing and schema lookup across all three connectors.', 'Each operation uses the driver’s parameter interface for its variable predicates.', 'Placeholder syntax varies by database. The invariant is the separation of SQL text and values.')),
]);
