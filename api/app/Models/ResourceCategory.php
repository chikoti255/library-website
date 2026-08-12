<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ResourceCategory extends Model
{
    protected $fillable = ['organisation_id', 'icon', 'sort_order'];

    public function translations()
    {
        return $this->hasMany(ResourceCategoryTranslation::class);
    }

    public function resources()
    {
        return $this->hasMany(Resource::class);
    }
}
