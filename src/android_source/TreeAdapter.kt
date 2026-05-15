package com.gandhasiri.project

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView

// ADAPTER FOR TREE LIST RECYCLERVIEW
class TreeAdapter(private var treeList: List<TreeEntity>) : 
    RecyclerView.Adapter<TreeAdapter.TreeViewHolder>() {

    class TreeViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val treeId: TextView = view.findViewById(R.id.txtTreeId)
        val details: TextView = view.findViewById(R.id.txtDetails)
        val status: TextView = view.findViewById(R.id.txtStatus)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): TreeViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_tree_row, parent, false)
        return TreeViewHolder(view)
    }

    override fun onBindViewHolder(holder: TreeViewHolder, position: Int) {
        val tree = treeList[position]
        holder.treeId.text = "ID: ${tree.treeId}"
        holder.details.text = "Girth: ${tree.girthSize}cm | Age: ${tree.treeAge}y"
        holder.status.text = tree.healthStatus
    }

    override fun getItemCount() = treeList.size

    fun updateData(newList: List<TreeEntity>) {
        treeList = newList
        notifyDataSetChanged()
    }
}
