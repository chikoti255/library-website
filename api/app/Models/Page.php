<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Page extends Model
{
    protected $fillable = ['organisation_id', 'page_key', 'status', 'published_at', 'featured_image_path', 'sort_order'];

    protected $casts = ['published_at' => 'datetime'];

    public function translations()
    {
        return $this->hasMany(PageTranslation::class);
    }

    public function organisation()
    {
        return $this->belongsTo(Organisation::class);
    }
}
