<?php

namespace App\Http\Middleware;

use App\Models\Module;
use App\Models\Organisation;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ModuleEnabled
{
    public function handle(Request $request, Closure $next, string $moduleKey): Response
    {
        $org = Organisation::first();

        if (! $org) {
            abort(404);
        }

        $module = Module::where('organisation_id', $org->id)
            ->where('module_key', $moduleKey)
            ->first();

        if (! $module || ! $module->enabled) {
            abort(404, 'This module is not enabled.');
        }

        return $next($request);
    }
}
