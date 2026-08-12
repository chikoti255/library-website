<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MembershipTypeTranslation extends Model
{
    protected $fillable = [
        'membership_type_id', 'locale', 'name', 'description',
        'eligibility', 'how_to_join', 'benefits',
        'meta_title', 'meta_description', 'is_complete',
    ];

    protected $casts = ['is_complete' => 'boolean'];

    public function membershipType()
    {
        return $this->belongsTo(MembershipType::class);
    }
}
