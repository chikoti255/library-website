<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NewsItem extends Model
{
    protected $fillable = ['organisation_id', 'author_id', 'status', 'published_at', 'featured_image_path', 'sort_order'];

    protected $casts = ['published_at' => 'datetime'];

    public function translations()
    {
        return $this->hasMany(NewsItemTranslation::class);
    }

    public function organisation()
    {
        return $this->belongsTo(Organisation::class);
    }

    public function author()
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}
