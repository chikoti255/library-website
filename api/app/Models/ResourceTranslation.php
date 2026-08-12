<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ResourceTranslation extends Model
{
    protected $fillable = ['resource_id', 'locale', 'name', 'description', 'meta_title', 'meta_description', 'is_complete'];

    protected $casts = ['is_complete' => 'boolean'];

    public function resource()
    {
        return $this->belongsTo(Resource::class);
    }
}
