<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ResourceCategoryTranslation extends Model
{
    protected $fillable = ['resource_category_id', 'locale', 'name', 'description', 'is_complete'];

    protected $casts = ['is_complete' => 'boolean'];

    public function category()
    {
        return $this->belongsTo(ResourceCategory::class, 'resource_category_id');
    }
}
