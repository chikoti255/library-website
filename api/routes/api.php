<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\LogoutController;
use App\Http\Controllers\Auth\MeController;

// Public routes
Route::prefix('public/{locale}')->group(function () {
    Route::get('config', [\App\Http\Controllers\Public\ConfigController::class, 'show']);
    Route::get('pages/{slug}', [\App\Http\Controllers\Public\PageController::class, 'show']);
    Route::get('news', [\App\Http\Controllers\Public\NewsController::class, 'index']);
    Route::get('news/{slug}', [\App\Http\Controllers\Public\NewsController::class, 'show']);
    Route::get('resources', [\App\Http\Controllers\Public\ResourceController::class, 'index']);
    Route::get('resource-categories', [\App\Http\Controllers\Public\ResourceController::class, 'categories']);
    Route::get('membership', [\App\Http\Controllers\Public\MembershipController::class, 'index']);
    Route::get('services', [\App\Http\Controllers\Public\ServiceController::class, 'index']);
    Route::get('branches', [\App\Http\Controllers\Public\BranchController::class, 'index']);
    Route::get('events', [\App\Http\Controllers\Public\EventController::class, 'index'])->middleware('module:events');
    Route::get('staff', [\App\Http\Controllers\Public\StaffController::class, 'index'])->middleware('module:staff');
});

// Auth
Route::post('auth/login', LoginController::class);

// Admin (authenticated)
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::post('auth/logout', LogoutController::class);
    Route::get('auth/me', MeController::class);

    Route::get('organisation', [\App\Http\Controllers\Admin\OrganisationController::class, 'show']);
    Route::put('organisation', [\App\Http\Controllers\Admin\OrganisationController::class, 'update']);

    Route::get('modules', [\App\Http\Controllers\Admin\ModuleController::class, 'index']);
    Route::put('modules/{module}', [\App\Http\Controllers\Admin\ModuleController::class, 'update']);

    Route::apiResource('news', \App\Http\Controllers\Admin\NewsController::class);
    Route::put('news/{news}/status', [\App\Http\Controllers\Admin\NewsController::class, 'updateStatus']);

    Route::apiResource('resources', \App\Http\Controllers\Admin\ResourceController::class);
    Route::put('resources/{resource}/status', [\App\Http\Controllers\Admin\ResourceController::class, 'updateStatus']);
    Route::apiResource('resource-categories', \App\Http\Controllers\Admin\ResourceCategoryController::class);

    Route::apiResource('membership', \App\Http\Controllers\Admin\MembershipController::class);
    Route::put('membership/{membership}/status', [\App\Http\Controllers\Admin\MembershipController::class, 'updateStatus']);

    Route::apiResource('services', \App\Http\Controllers\Admin\ServiceController::class);
    Route::put('services/{service}/status', [\App\Http\Controllers\Admin\ServiceController::class, 'updateStatus']);

    Route::apiResource('branches', \App\Http\Controllers\Admin\BranchController::class);
    Route::put('branches/{branch}/status', [\App\Http\Controllers\Admin\BranchController::class, 'updateStatus']);

    Route::apiResource('events', \App\Http\Controllers\Admin\EventController::class);
    Route::put('events/{event}/status', [\App\Http\Controllers\Admin\EventController::class, 'updateStatus']);

    Route::apiResource('staff', \App\Http\Controllers\Admin\StaffController::class);
    Route::put('staff/{staff}/status', [\App\Http\Controllers\Admin\StaffController::class, 'updateStatus']);

    Route::apiResource('pages', \App\Http\Controllers\Admin\PageController::class);
    Route::put('pages/{page}/status', [\App\Http\Controllers\Admin\PageController::class, 'updateStatus']);

    Route::apiResource('users', \App\Http\Controllers\Admin\UserController::class);
    Route::put('users/{user}/roles', [\App\Http\Controllers\Admin\UserController::class, 'updateRoles']);

    Route::post('media', [\App\Http\Controllers\Admin\MediaController::class, 'store']);
    Route::delete('media/{media}', [\App\Http\Controllers\Admin\MediaController::class, 'destroy']);
});
