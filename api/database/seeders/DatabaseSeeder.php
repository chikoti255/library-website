<?php

namespace Database\Seeders;

use App\Models\Organisation;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Roles (guard must match Sanctum)
        foreach (['super_admin', 'org_admin', 'editor', 'translator'] as $role) {
            Role::firstOrCreate(['name' => $role, 'guard_name' => 'web']);
        }

        // Demo organisation
        $org = Organisation::firstOrCreate(
            ['slug' => 'demo-library'],
            [
                'name' => 'Demo University Library',
                'tagline' => 'Knowledge for All',
                'theme' => [
                    'primary' => '#1d4ed8',
                    'secondary' => '#0f172a',
                    'accent' => '#f59e0b',
                ],
                'contacts' => [
                    'phone' => '+255 123 456 789',
                    'email' => 'library@demo.ac.tz',
                    'address' => 'P.O. Box 1234, Dar es Salaam, Tanzania',
                ],
                'opening_hours' => [
                    'monday_friday' => '8:00 AM – 8:00 PM',
                    'saturday' => '9:00 AM – 5:00 PM',
                    'sunday' => 'Closed',
                ],
                'social_links' => [
                    'facebook' => 'https://facebook.com',
                    'twitter' => 'https://twitter.com',
                ],
                'settings' => [],
            ]
        );

        // Default modules
        $modules = ['news', 'resources', 'membership', 'services', 'branches', 'events', 'staff', 'contact'];
        foreach ($modules as $key) {
            \App\Models\Module::firstOrCreate(
                ['organisation_id' => $org->id, 'module_key' => $key],
                ['enabled' => true],
            );
        }

        // Super admin user
        $admin = User::firstOrCreate(
            ['email' => 'admin@demo.ac.tz'],
            [
                'organisation_id' => $org->id,
                'name' => 'Super Admin',
                'password' => Hash::make('password'),
            ]
        );
        $admin->assignRole('super_admin');

        // Editor user
        $editor = User::firstOrCreate(
            ['email' => 'editor@demo.ac.tz'],
            [
                'organisation_id' => $org->id,
                'name' => 'Content Editor',
                'password' => Hash::make('password'),
            ]
        );
        $editor->assignRole('editor');
    }
}
