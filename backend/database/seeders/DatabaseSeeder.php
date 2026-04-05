<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Category;
use App\Models\Priority;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Users
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@test.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        User::create([
            'name' => 'Agent User',
            'email' => 'agent@test.com',
            'password' => Hash::make('password'),
            'role' => 'agent',
        ]);

        User::create([
            'name' => 'John Requester',
            'email' => 'user@test.com',
            'password' => Hash::make('password'),
            'role' => 'requester',
        ]);

        // Categories
        Category::create(['name' => 'IT Support']);
        Category::create(['name' => 'Access Requests']);
        Category::create(['name' => 'Hardware Maintenance']);
        Category::create(['name' => 'Network Issue']);

        // Priorities
        Priority::create(['name' => 'Low', 'level' => 1]);
        Priority::create(['name' => 'Medium', 'level' => 2]);
        Priority::create(['name' => 'High', 'level' => 3]);
        Priority::create(['name' => 'Urgent', 'level' => 4]);
    }
}
