<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Branch extends Model
{
    protected $fillable = ['organisation_id', 'email', 'phone', 'opening_hours', 'map_url', 'status', 'published_at', 'featured_image_path', 'sort_order'];

    protected $casts = ['published_at' => 'datetime', 'opening_hours' => 'array'];

    public function translations()
    {
        return $this->hasMany(BranchTranslation::class);
    }
}
