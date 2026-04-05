<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\User;
use App\Models\Attachment;
use App\Models\TicketAssignee;
use App\Models\Category;
use App\Models\Priority;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class TicketController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();
        $query = Ticket::with(['requester', 'category', 'priority', 'assignees']);

        if ($user->role === 'requester') {
            // Requesters see only their own tickets
            $query->where('requester_id', $user->id);
        }
        // Agents and Admins see ALL tickets

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }
        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }
        if ($request->has('priority_id')) {
            $query->where('priority_id', $request->priority_id);
        }
        if ($request->has('q')) {
            $query->where(function ($q) use ($request) {
                $q->where('title', 'LIKE', '%' . $request->q . '%')
                  ->orWhere('description', 'LIKE', '%' . $request->q . '%');
            });
        }

        return $query->latest()->paginate(15);
    }

    public function store(Request $request)
    {
        $user = Auth::user();
        if ($user->role === 'agent') {
            return response()->json(['message' => 'Les agents ne peuvent pas créer de tickets.'], 403);
        }

        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'priority_id' => 'required|exists:priorities,id',
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'attachments.*' => 'sometimes|file|max:5120', // Max 5MB per file
        ]);

        return DB::transaction(function () use ($request) {
            $ticket = Ticket::create([
                'requester_id' => Auth::id(),
                'category_id' => $request->category_id,
                'priority_id' => $request->priority_id,
                'title' => $request->title,
                'description' => $request->description,
                'status' => 'open',
            ]);

            // Create initial message
            $message = TicketMessage::create([
                'ticket_id' => $ticket->id,
                'author_id' => Auth::id(),
                'body' => $request->description,
                'type' => 'message'
            ]);

            // Handle Attachments
            \Illuminate\Support\Facades\Log::info("Files received: " . count($request->file("attachments") ?? []));
            if ($request->hasFile('attachments')) {
                foreach ($request->file('attachments') as $file) {
                    $path = $file->store('attachments', 'public');
                    Attachment::create([
                        'ticket_id' => $ticket->id,
                        'message_id' => $message->id,
                        'path' => $path,
                        'original_name' => $file->getClientOriginalName(),
                        'mime' => $file->getMimeType(),
                        'size' => $file->getSize(),
                    ]);
                }
            }

            return response()->json($ticket->load(['requester', 'category', 'priority', 'assignees', 'messages.author', 'messages.attachments']), 201);
        });
    }

    public function show($id)
    {
        $user = Auth::user();
        $ticket = Ticket::with(['requester', 'category', 'priority', 'assignees', 'messages.author', 'messages.attachments'])->findOrFail($id);

        if ($user->role === 'requester' && $ticket->requester_id !== $user->id) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        return $ticket;
    }

    public function update(Request $request, $id)
    {
        $user = Auth::user();
        $ticket = Ticket::findOrFail($id);

        $data = $request->validate([
            'status' => 'sometimes|in:open,in_progress,resolved,closed',
            'category_id' => 'sometimes|exists:categories,id',
            'priority_id' => 'sometimes|exists:priorities,id',
            'unassign' => 'sometimes|boolean',
            'agent_ids' => 'sometimes|array',
        ]);

        // Security
        if ($user->role === 'requester') {
            if ($ticket->requester_id !== $user->id) {
                return response()->json(['message' => 'Accès refusé'], 403);
            }
            // Requester can only close their own ticket
            if (isset($data['status']) && $data['status'] !== 'closed') {
                return response()->json(['message' => 'Seul un agent peut changer ce statut.'], 403);
            }
        } elseif ($user->role !== 'agent' && $user->role !== 'admin') {
            return response()->json(['message' => 'Permission refusée'], 403);
        }

        DB::transaction(function () use ($ticket, $data, $user) {
            $logs = [];

            if (isset($data['unassign']) && $data['unassign']) {
                $ticket->assignees()->detach();
                $logs[] = "Ticket désassigné par l'agent";
            } elseif (isset($data['agent_ids'])) {
                $ticket->assignees()->sync($data['agent_ids']);
                $names = User::whereIn('id', $data['agent_ids'])->pluck('name')->toArray();
                $logs[] = "Ticket assigné à : " . implode(', ', $names);
            }

            if (isset($data['status']) && $data['status'] !== $ticket->status) {
                $logs[] = "Statut changé de \"{$ticket->status}\" à \"{$data['status']}\"";
                $ticket->status = $data['status'];
                if ($data['status'] === 'resolved') $ticket->resolved_at = now();
                if ($data['status'] === 'closed') $ticket->closed_at = now();
            }

            if (isset($data['category_id']) && $data['category_id'] != $ticket->category_id) {
                $old = Category::find($ticket->category_id)->name ?? 'N/A';
                $new = Category::find($data['category_id'])->name;
                $logs[] = "Catégorie changée de \"$old\" à \"$new\"";
                $ticket->category_id = $data['category_id'];
            }

            if (isset($data['priority_id']) && $data['priority_id'] != $ticket->priority_id) {
                $old = Priority::find($ticket->priority_id)->name ?? 'N/A';
                $new = Priority::find($data['priority_id'])->name;
                $logs[] = "Priorité changée de \"$old\" à \"$new\"";
                $ticket->priority_id = $data['priority_id'];
            }

            $ticket->save();

            if (!empty($logs)) {
                TicketMessage::create([
                    'ticket_id' => $ticket->id,
                    'author_id' => $user->id,
                    'body' => implode("\n", $logs),
                    'type' => 'log'
                ]);
            }
        });

        return response()->json($ticket->load(['requester', 'category', 'priority', 'assignees', 'messages.author', 'messages.attachments']));
    }

    public function destroy($id)
    {
        $user = Auth::user();
        if ($user->role !== 'admin') {
            return response()->json(['message' => 'Seul l\'administrateur peut supprimer une tiquet.'], 403);
        }
        $ticket = Ticket::findOrFail($id);
        $ticket->delete();
        return response()->json(['message' => 'Ticket supprimé']);
    }
}
