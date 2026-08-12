<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Module extends Model
{
    protected $fillable = ['organisation_id', 'module_key', 'enabled'];

    protected $casts = ['enabled' => 'boolean'];

    public function organisation()
    {
        return $this->belongsTo(Organisation::class);
    }
}
