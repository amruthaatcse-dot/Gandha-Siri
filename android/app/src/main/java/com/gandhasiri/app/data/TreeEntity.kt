package com.gandhasiri.app.data

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "trees")
data class TreeEntity(
    @PrimaryKey @ColumnInfo(name = "id") val id: String,
    @ColumnInfo(name = "farmer_name") val farmerName: String,
    @ColumnInfo(name = "tree_age") val treeAge: Int,
    @ColumnInfo(name = "girth") val girth: Double,
    @ColumnInfo(name = "height") val height: Double,
    @ColumnInfo(name = "lat") val lat: Double,
    @ColumnInfo(name = "lng") val lng: Double,
    @ColumnInfo(name = "photo_path") val photoPath: String?,
    @ColumnInfo(name = "health_status") val healthStatus: String,
    @ColumnInfo(name = "notes") val notes: String,
    @ColumnInfo(name = "created_at") val createdAt: String,
    @ColumnInfo(name = "last_updated") val lastUpdated: String,
)
