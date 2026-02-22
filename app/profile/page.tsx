"use client"

import { useState, useRef } from "react"
import { useApp } from "@/lib/app-context"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useToast } from "@/components/ui/use-toast"
import { Camera, Upload, User } from "lucide-react"

export default function ProfilePage() {
  const { currentUser, updateUser } = useApp()
  const { toast } = useToast()
  const [profileImage, setProfileImage] = useState(currentUser?.profileImage || "")
  const [name, setName] = useState(currentUser?.name || "")
  const [isLoading, setIsLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!currentUser) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-muted-foreground">Please log in to view your profile.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Upload image to Supabase storage
  const uploadImageToSupabase = async (file: File): Promise<string | null> => {
    if (!isSupabaseConfigured() || !supabase) {
      // Fallback to data URL if Supabase is not configured
      return new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = (e) => resolve(e.target?.result as string)
        reader.readAsDataURL(file)
      })
    }

    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${currentUser.id}-${Date.now()}.${fileExt}`
      const filePath = `profiles/${fileName}`

      // Upload to Supabase storage
      const { error: uploadError } = await supabase.storage
        .from('user-files')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
        })

      if (uploadError) {
        console.error("Error uploading image:", uploadError.message)
        // Fallback to data URL
        return new Promise((resolve) => {
          const reader = new FileReader()
          reader.onload = (e) => resolve(e.target?.result as string)
          reader.readAsDataURL(file)
        })
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('user-files')
        .getPublicUrl(filePath)

      return publicUrl
    } catch (error) {
      console.error("Error uploading to Supabase:", error)
      // Fallback to data URL
      return new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = (e) => resolve(e.target?.result as string)
        reader.readAsDataURL(file)
      })
    }
  }

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setIsUploading(true)
      try {
        // Upload to Supabase and get the URL
        const imageUrl = await uploadImageToSupabase(file)
        if (imageUrl) {
          setProfileImage(imageUrl)
        }
      } catch (error) {
        console.error("Error handling image:", error)
        toast({
          title: "Error",
          description: "Failed to upload image. Please try again.",
          variant: "destructive",
        })
      } finally {
        setIsUploading(false)
      }
    }
  }

  const handleSave = async () => {
    setIsLoading(true)
    
    try {
      // Prepare the updates object
      const updates: { name?: string; profileImage?: string } = {}
      
      // Only update name if it was changed
      if (name && name !== currentUser.name) {
        updates.name = name
      }
      
      // Only update profileImage if it was changed
      if (profileImage && profileImage !== currentUser.profileImage) {
        updates.profileImage = profileImage
      }
      
      // Only save if there are changes
      if (Object.keys(updates).length > 0) {
        // Update user in local state and sync to Supabase
        updateUser(currentUser.id, updates)
        
        toast({
          title: "Profile updated",
          description: "Your profile has been updated successfully.",
        })
        
        // Small delay to allow state to update before reload
        setTimeout(() => {
          window.location.reload()
        }, 500)
      } else {
        toast({
          title: "No changes",
          description: "No changes were made to your profile.",
        })
      }
    } catch (error) {
      console.error("Error saving profile:", error)
      toast({
        title: "Error",
        description: "Failed to save profile. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto py-8 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Profile Settings</CardTitle>
          <CardDescription>Manage your profile information and picture</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Profile Picture Section */}
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <Avatar className="h-32 w-32 border-4 border-primary/20">
                <AvatarImage src={profileImage} alt={currentUser.name} />
                <AvatarFallback className="text-4xl bg-primary/10">
                  {currentUser.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <Label
                htmlFor="profile-picture"
                className="absolute bottom-0 right-0 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90"
              >
                <Camera className="h-5 w-5" />
                <span className="sr-only">Upload profile picture</span>
              </Label>
              <Input
                id="profile-picture"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
            </div>
            <p className="text-sm text-muted-foreground">
              Click the camera icon to upload a profile picture
            </p>
          </div>

          {/* Name Section */}
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
            />
          </div>

          {/* Email Section (Read-only) */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              value={currentUser.email}
              disabled
              className="bg-muted"
            />
            <p className="text-xs text-muted-foreground">Email cannot be changed</p>
          </div>

          {/* Role Section (Read-only) */}
          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Input
              id="role"
              value={currentUser.role === "admin" ? "Administrator" : "User"}
              disabled
              className="bg-muted capitalize"
            />
          </div>

          {/* Status Section (Read-only) */}
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Input
              id="status"
              value={currentUser.verified ? "Verified" : currentUser.status}
              disabled
              className="bg-muted capitalize"
            />
          </div>

          {/* ID Image Section */}
          <div className="space-y-2">
            <Label>Company ID (from registration)</Label>
            <div className="rounded-lg border border-input p-4">
              {currentUser.companyIdImage ? (
                <img 
                  src={currentUser.companyIdImage} 
                  alt="Company ID" 
                  className="h-auto w-full rounded-md object-contain max-h-48"
                />
              ) : (
                // Static example image
                <img 
                  src="https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=400&h=250&fit=crop" 
                  alt="Example Company ID" 
                  className="h-auto w-full rounded-md object-contain max-h-48"
                />
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              This ID was uploaded during the registration process
            </p>
          </div>

          {/* Save Button */}
          <Button onClick={handleSave} disabled={isLoading} className="w-full">
            {isLoading ? (
              "Saving..."
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
