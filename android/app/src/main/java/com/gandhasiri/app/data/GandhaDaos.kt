package com.gandhasiri.app.data

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import kotlinx.coroutines.flow.Flow

@Dao
interface TreeDao {
    @Query("SELECT * FROM trees ORDER BY created_at DESC")
    fun observeTrees(): Flow<List<TreeEntity>>

    @Query("SELECT * FROM trees ORDER BY created_at DESC")
    suspend fun getAll(): List<TreeEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(tree: TreeEntity)

    @Delete
    suspend fun delete(tree: TreeEntity)

    @Query("DELETE FROM trees WHERE id = :id")
    suspend fun deleteById(id: String): Int

    @Query("SELECT COUNT(*) FROM trees")
    fun observeCount(): Flow<Int>
}

@Dao
interface AlertDao {
    @Query("SELECT * FROM alerts ORDER BY timestamp DESC")
    fun observeAlerts(): Flow<List<AlertEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(alert: AlertEntity)

    @Query("DELETE FROM alerts WHERE id = :id")
    suspend fun deleteById(id: String): Int
}
