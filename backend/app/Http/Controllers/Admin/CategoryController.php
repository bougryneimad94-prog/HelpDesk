<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Priority;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CategoryController extends Controller
{
    public function index()
    {
        return Category::withCount('tickets')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100|unique:categories,name',
            'active' => 'boolean'
        ]);
        return Category::create($data);
    }

    public function update(Request $request, $id)
    {
        $category = Category::findOrFail($id);
        $data = $request->validate([
            'name' => 'sometimes|string|max:100|unique:categories,name,' . $id,
            'active' => 'boolean'
        ]);
        $category->update($data);
        return $category;
    }

    public function destroy($id)
    {
        if (Auth::user()->role !== 'admin') {
            return response()->json(['message' => 'Seul l\'administrateur peut supprimer définitivement.'], 403);
        }

        $category = Category::findOrFail($id);
        
        // Dissocier les tickets avant suppression
        \App\Models\Ticket::where('category_id', $id)->update(['category_id' => null]);
        
        $category->delete();
        return response()->json(['message' => 'Catégorie supprimée définitivement']);
    }
}
