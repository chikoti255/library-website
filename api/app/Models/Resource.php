<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Resource extends Model
{
    protected $fillable = [
        'organisation_id', 'resource_category_id', 'resource_type',
        'url', 'status', 'published_at', 'thumbnail_path', 'sort_order',
    ];

    protected $casts = ['published_at' => 'datetime'];

    public function translations()
    {
        return $this->hasMany(ResourceTranslation::class);
    }

    public function category()
    {
        return $this->belongsTo(ResourceCategory::class, 'resource_category_id');
    }
}
