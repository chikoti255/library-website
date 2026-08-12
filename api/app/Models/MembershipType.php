<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MembershipType extends Model
{
    protected $fillable = ['organisation_id', 'status', 'published_at', 'sort_order'];

    protected $casts = ['published_at' => 'datetime'];

    public function translations()
    {
        return $this->hasMany(MembershipTypeTranslation::class);
    }
}
