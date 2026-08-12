<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

// Public path the API is mounted at. Empty/unset means the app owns the domain
// root (local dev, tests). In production the container is served under a
// sub-path and nginx passes the full path through unrewritten, so Laravel has
// to route on the real public URI — that also keeps paginator links and
// $request->url() correct without any URL rewriting.
//
// Read via getenv() rather than env(): this file runs before Laravel loads
// .env, so only real process environment variables are visible here. The
// php-fpm pool is configured with `clear_env = no` so Compose's `environment:`
// values reach PHP. See deploy/php-fpm-pool.conf.
$apiPrefix = trim(getenv('API_PREFIX') ?: 'api', '/');

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        api: __DIR__.'/../routes/api.php',
        apiPrefix: $apiPrefix,
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'role' => \Spatie\Permission\Middleware\RoleMiddleware::class,
            'permission' => \Spatie\Permission\Middleware\PermissionMiddleware::class,
            'module' => \App\Http\Middleware\ModuleEnabled::class,
        ]);
        $middleware->prepend(\App\Http\Middleware\HandleCors::class);
    })
    ->withExceptions(function (Exceptions $exceptions) use ($apiPrefix): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is($apiPrefix.'/*'),
        );
    })->create();
