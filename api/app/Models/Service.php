<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    protected $fillable = ['organisation_id', 'icon', 'status', 'published_at', 'featured_image_path', 'sort_order'];

    protected $casts = ['published_at' => 'datetime'];

    public function translations()
    {
        return $this->hasMany(ServiceTranslation::class);
    }
}
