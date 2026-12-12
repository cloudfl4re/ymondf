package com.mornfire.ymondf.mc.registry;

import com.mornfire.ymondf.content.fragment.FragmentArticle;
import com.mornfire.ymondf.content.fragment.FragmentLibrary;
import com.mornfire.ymondf.core.ModId;
import com.mornfire.ymondf.mc.YmondfMod;
import com.mornfire.ymondf.mc.block.ModBlocks;
import java.util.List;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.chat.Component;
import net.minecraft.world.item.BlockItem;
import net.minecraft.world.item.CreativeModeTab;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.component.CustomModelData;
import net.neoforged.neoforge.registries.DeferredHolder;
import net.neoforged.neoforge.registries.DeferredItem;
import net.neoforged.neoforge.registries.DeferredRegister;

public final class ModCreativeTab {
    public static final DeferredRegister<CreativeModeTab> TABS =
            DeferredRegister.create(Registries.CREATIVE_MODE_TAB, ModId.MOD_ID);

    public static final DeferredHolder<CreativeModeTab, CreativeModeTab> MAIN =
            TABS.register(RegistryIds.TAB_MAIN, () -> CreativeModeTab.builder()
                    .title(Component.translatable("itemGroup.ymondf.main"))
                    .icon(() -> new ItemStack(ModItems.DOSSIER.get()))
                    .displayItems(ModCreativeTab::fill)
                    .build());

    private static void fill(CreativeModeTab.ItemDisplayParameters parameters,
                             CreativeModeTab.Output output) {
        output.accept(new ItemStack(ModItems.DOSSIER.get()));
        for (DeferredItem<BlockItem> item : ModBlocks.BUILDING_ITEMS) {
            output.accept(new ItemStack(item.get()));
        }
        List<FragmentArticle> articles = YmondfMod.services().get(FragmentLibrary.class).all();
        if (articles.isEmpty()) {

            for (int texture = 1; texture <= FragmentArticle.TEXTURE_VARIANTS; texture++) {
                output.accept(fragment(null, texture));
            }
            return;
        }

        for (FragmentArticle article : articles) {
            output.accept(fragment(article.number(), article.texture()));
        }
    }

    private static ItemStack fragment(Integer number, int texture) {
        ItemStack stack = new ItemStack(ModItems.FRAGMENT.get());
        if (number != null) {
            stack.set(ModDataComponents.FRAGMENT_NUMBER.get(), number);
        }
        stack.set(DataComponents.CUSTOM_MODEL_DATA, new CustomModelData(texture));
        return stack;
    }

    private ModCreativeTab() {
    }
}
