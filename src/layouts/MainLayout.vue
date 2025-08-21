<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          @click="toggleLeftDrawer"
        />

        <q-toolbar-title>
          Invoice Manager
        </q-toolbar-title>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
    >
      <q-list>
        <q-item-label header>Navigation</q-item-label>
        
        <q-item
          clickable
          v-ripple
          @click="$router.push('/')"
          active-class="text-primary"
        >
          <q-item-section avatar>
            <q-icon name="dashboard" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Dashboard</q-item-label>
          </q-item-section>
        </q-item>
        
        <q-item
          clickable
          v-ripple
          @click="$router.push('/invoices')"
          active-class="text-primary"
        >
          <q-item-section avatar>
            <q-icon name="receipt" />
          </q-item-section>
          <q-item-section>
            <q-item-label>All Invoices</q-item-label>
          </q-item-section>
        </q-item>
        
        <q-item
          clickable
          v-ripple
          @click="$router.push('/form')"
          active-class="text-primary"
        >
          <q-item-section avatar>
            <q-icon name="add_circle" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Form</q-item-label>
          </q-item-section>
        </q-item>
        <q-item
          clickable
          v-ripple
          @click="$router.push('/invoice/new')"
          active-class="text-primary"
        >
          <q-item-section avatar>
            <q-icon name="add_circle" />
          </q-item-section>
          <q-item-section>
            <q-item-label>New Invoice</q-item-label>
          </q-item-section>
        </q-item>
        
        <q-item
          clickable
          v-ripple
          @click="$router.push('/templates')"
          active-class="text-primary"
        >
          <q-item-section avatar>
            <q-icon name="design_services" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Templates</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const leftDrawerOpen = ref(false)

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}
</script>
