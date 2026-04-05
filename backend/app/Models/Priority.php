<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Priority extends Model
{
    protected $fillable = ['name', 'level', 'active'];

    protected $casts = [
        'active' => 'boolean',
        'level' => 'integer',
    ];

    public function tickets()
    {
        return $this->hasMany(Ticket::class);
    }
}
