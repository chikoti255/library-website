<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Organisation extends Model
{
    protected $fillable = [
        'name', 'slug', 'tagline', 'logo_path',
        'theme', 'contacts', 'opening_hours', 'social_links', 'settings',
    ];

    protected $casts = [
        'theme' => 'array',
        'contacts' => 'array',
        'opening_hours' => 'array',
        'social_links' => 'array',
        'settings' => 'array',
    ];

    public function users()
    {
        return $this->hasMany(User::class);
    }

    public function modules()
    {
        return $this->hasMany(Module::class);
    }
}
