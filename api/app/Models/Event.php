<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    protected $fillable = ['organisation_id', 'starts_at', 'ends_at', 'location', 'registration_url', 'status', 'published_at', 'featured_image_path', 'sort_order'];

    protected $casts = ['published_at' => 'datetime', 'starts_at' => 'datetime', 'ends_at' => 'datetime'];

    public function translations()
    {
        return $this->hasMany(EventTranslation::class);
    }
}
