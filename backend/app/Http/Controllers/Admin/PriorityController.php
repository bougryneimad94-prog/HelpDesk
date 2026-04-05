<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Priority;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class PriorityController extends Controller
{
    public function index()
    {
        return Priority::withCount('tickets')->orderBy('level', 'asc')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'level' => 'required|integer',
            'active' => 'boolean'
        ]);
        return Priority::create($data);
    }

    public function update(Request $request, $id)
    {
        $priority = Priority::findOrFail($id);
        $data = $request->validate([
            'name' => 'sometimes|string|max:100',
            'level' => 'sometimes|integer',
            'active' => 'boolean'
        ]);
        $priority->update($data);
        return $priority;
    }

    public function destroy($id)
    {
        if (Auth::user()->role !== 'admin') {
            return response()->json(['message' => 'Seul l\'administrateur peut supprimer définitivement.'], 403);
        }

        $priority = Priority::findOrFail($id);
        
        // Dissocier les tickets avant suppression
        Ticket::where('priority_id', $id)->update(['priority_id' => null]);
        
        $priority->delete();
        return response()->json(['message' => 'Priorité supprimée définitivement']);
    }
}
