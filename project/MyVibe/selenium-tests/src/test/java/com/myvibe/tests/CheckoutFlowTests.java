package com.myvibe.tests;

import com.myvibe.pages.ConfirmationPage;
import com.myvibe.pages.NewPlaylistPage;
import com.myvibe.pages.PlaylistsPage;
import com.myvibe.pages.ReviewPlaylistPage;
import com.myvibe.utils.TestData;
import org.testng.Assert;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

/** Scenario 4 – Create-playlist flow: details → review → save (the checkout flow). */
public class CheckoutFlowTests extends BaseTest {
    private NewPlaylistPage step1;

    @BeforeMethod(alwaysRun = true)
    public void startFlow() {
        loginAsDemoUser();
        step1 = new PlaylistsPage(driver).open().clickNewPlaylist();
    }

    @Test(priority = 1, description = "TC4.1 Continuing without a name shows a validation error")
    public void nameIsRequired() {
        step1.enterName("").continueExpectingError();
        Assert.assertEquals(step1.errorMessage(), "Playlist name is required.");
        Assert.assertTrue(step1.currentUrl().contains("playlist_new.php"), "Should stay on step 1");
    }

    @Test(priority = 2, description = "TC4.2 The review step shows exactly what was entered")
    public void reviewShowsEnteredDetails() {
        String name = TestData.uniqueName("Review");
        ReviewPlaylistPage review = step1.enterName(name).enterDescription("Songs for the road")
                .chooseMood("ocean").selectSong(TestData.SONG_VELVET).selectSong(TestData.SONG_NEON)
                .continueToReview();
        Assert.assertEquals(review.name(), name);
        Assert.assertEquals(review.description(), "Songs for the road");
        Assert.assertEquals(review.mood(), "Ocean");
        Assert.assertEquals(review.songCount(), 2);
    }

    @Test(priority = 3, description = "TC4.3 Going back to edit keeps the name and selected songs")
    public void editKeepsDraft() {
        String name = TestData.uniqueName("Draft");
        NewPlaylistPage back = step1.enterName(name).selectSong(TestData.SONG_MIDNIGHT).continueToReview().edit();
        Assert.assertEquals(back.nameValue(), name);
        Assert.assertTrue(back.isSongSelected(TestData.SONG_MIDNIGHT), "Previously picked song should stay ticked");
        Assert.assertEquals(back.pickedCount(), 1);
    }

    @Test(priority = 4, description = "TC4.4 Cancelling the flow saves nothing")
    public void cancelSavesNothing() {
        String name = TestData.uniqueName("Cancelled");
        PlaylistsPage list = step1.enterName(name).selectSong(TestData.SONG_RAINY).continueToReview().cancel();
        Assert.assertTrue(list.flashText().contains("cancelled"), "A cancelled message should be shown");
        Assert.assertFalse(list.playlistNames().contains(name), "Cancelled playlist must not be created");
    }

    @Test(priority = 5, description = "TC4.5 Confirming the review saves the playlist and opens the confirmation")
    public void confirmSavesPlaylist() {
        String name = TestData.uniqueName("Saved");
        ConfirmationPage done = step1.enterName(name).selectSong(TestData.SONG_VELVET).continueToReview().confirmAndSave();
        Assert.assertEquals(done.heading(), "Playlist saved!");
        Assert.assertTrue(done.currentUrl().contains("playlist_saved.php?id="), "Should be on the confirmation page");
    }
}
