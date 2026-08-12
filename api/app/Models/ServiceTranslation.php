<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ServiceTranslation extends Model
{
    protected $fillable = ['service_id', 'locale', 'name', 'summary', 'body', 'meta_title', 'meta_description', 'is_complete'];

    protected $casts = ['is_complete' => 'boolean'];

    public function service()
    {
        return $this->belongsTo(Service::class);
    }
}
