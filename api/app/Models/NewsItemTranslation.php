<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NewsItemTranslation extends Model
{
    protected $fillable = ['news_item_id', 'locale', 'title', 'slug', 'excerpt', 'body', 'meta_title', 'meta_description', 'is_complete'];

    protected $casts = ['is_complete' => 'boolean'];

    public function newsItem()
    {
        return $this->belongsTo(NewsItem::class);
    }
}
