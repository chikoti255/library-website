<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EventTranslation extends Model
{
    protected $fillable = ['event_id', 'locale', 'title', 'slug', 'excerpt', 'body', 'meta_title', 'meta_description', 'is_complete'];

    protected $casts = ['is_complete' => 'boolean'];

    public function event()
    {
        return $this->belongsTo(Event::class);
    }
}
