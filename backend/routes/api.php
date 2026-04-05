<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\TicketController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\PriorityController;
use App\Http\Controllers\Admin\UserController;

// Public routes
Route::post('/auth/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Tickets
    Route::get('/tickets', [TicketController::class, 'index']);
    Route::post('/tickets', [TicketController::class, 'store']);
    Route::get('/tickets/{id}', [TicketController::class, 'show']);
    Route::patch('/tickets/{id}', [TicketController::class, 'update']);
    Route::delete('/tickets/{id}', [TicketController::class, 'destroy']);

    // Messages
    Route::get('/tickets/{id}/messages', [MessageController::class, 'index']);
    Route::post('/tickets/{id}/messages', [MessageController::class, 'store']);

    // Metadata (accessible for all logged in users like for ticket creation)
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/priorities', [PriorityController::class, 'index']);

    // Admin & Agent management routes
    Route::middleware('can:isAgent')->group(function () {
        Route::apiResource('/categories', CategoryController::class)->except(['index']);
        Route::apiResource('/priorities', PriorityController::class)->except(['index']);
    });

    Route::middleware('can:isAdmin')->group(function () {
        Route::apiResource('/users', UserController::class);
    });
});
