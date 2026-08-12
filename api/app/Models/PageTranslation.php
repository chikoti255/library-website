<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PageTranslation extends Model
{
    protected $fillable = ['page_id', 'locale', 'title', 'slug', 'body', 'meta_title', 'meta_description', 'is_complete'];

    protected $casts = ['is_complete' => 'boolean'];

    public function page()
    {
        return $this->belongsTo(Page::class);
    }
}
