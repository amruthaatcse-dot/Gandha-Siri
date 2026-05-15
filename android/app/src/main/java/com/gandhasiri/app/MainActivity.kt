package com.gandhasiri.app

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity

/**
 * Minimal launcher activity. Wire [AppDatabase] + DAOs from a ViewModel when building native UI.
 */
class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
    }
}
