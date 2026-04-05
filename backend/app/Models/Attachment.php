<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Attachment extends Model
{
    public $timestamps = false; // Using custom created_at defined in migration

    protected $fillable = [
        'ticket_id', 'message_id', 'path', 'original_name', 'mime', 'size'
    ];

    public function ticket()
    {
        return $this->belongsTo(Ticket::class);
    }

    public function message()
    {
        return $this->belongsTo(TicketMessage::class);
    }
}
