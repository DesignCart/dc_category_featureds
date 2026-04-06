{assign var=heading value=$dc_featureds_intro.heading_level|default:'h2'}
<section class="dc-category-featureds" data-dc-featureds>
  {if $dc_featureds_intro.title|trim neq ''}
    {if $heading == 'h1'}
      <h1 class="dc-featureds-intro-title">{$dc_featureds_intro.title|escape:'htmlall':'UTF-8'}</h1>
    {elseif $heading == 'h2'}
      <h2 class="dc-featureds-intro-title">{$dc_featureds_intro.title|escape:'htmlall':'UTF-8'}</h2>
    {elseif $heading == 'h3'}
      <h3 class="dc-featureds-intro-title">{$dc_featureds_intro.title|escape:'htmlall':'UTF-8'}</h3>
    {elseif $heading == 'h4'}
      <h4 class="dc-featureds-intro-title">{$dc_featureds_intro.title|escape:'htmlall':'UTF-8'}</h4>
    {elseif $heading == 'h5'}
      <h5 class="dc-featureds-intro-title">{$dc_featureds_intro.title|escape:'htmlall':'UTF-8'}</h5>
    {else}
      <h6 class="dc-featureds-intro-title">{$dc_featureds_intro.title|escape:'htmlall':'UTF-8'}</h6>
    {/if}
  {/if}

  {if $dc_featureds_intro.description|trim neq ''}
    <div class="dc-featureds-intro-description">{$dc_featureds_intro.description nofilter}</div>
  {/if}

  <div class="row dc-featureds-grid g-4 align-items-stretch">
    {foreach from=$dc_featureds_items item=item name=dcfeat}
      <div class="{$dc_featured_col_class|escape:'htmlall':'UTF-8'} d-flex">
        <article class="dc-featured-box d-flex flex-column flex-fill w-100">
          <div class="dc-featured-box-inner d-flex flex-column flex-fill">
            <div class="dc-featured-box-head d-flex align-items-center flex-nowrap">
              <span class="dc-featured-badge flex-shrink-0" aria-hidden="true">{$smarty.foreach.dcfeat.iteration|string_format:"%02d"}</span>
              {if $item.title|trim neq ''}
                <h3 class="dc-featured-title mb-0 flex-fill">{$item.title|escape:'htmlall':'UTF-8'}</h3>
              {/if}
            </div>
            <div class="dc-featured-content flex-grow-1">{$item.content nofilter}</div>
          </div>
        </article>
      </div>
    {/foreach}
  </div>

  <style>
    .dc-category-featureds .dc-featureds-intro-title {
      font-size: {$dc_featureds_appearance.intro_title.font_size|intval}px;
      font-weight: {$dc_featureds_appearance.intro_title.font_weight|intval};
      color: {$dc_featureds_appearance.intro_title.color|escape:'htmlall':'UTF-8'};
      text-align: {if $dc_featureds_appearance.intro_title.center}center{else}left{/if};
      text-transform: {if $dc_featureds_appearance.intro_title.uppercase}uppercase{else}none{/if};
    }
    .dc-category-featureds .dc-featureds-intro-description {
      font-size: {$dc_featureds_appearance.intro_description.font_size|intval}px;
      font-weight: {$dc_featureds_appearance.intro_description.font_weight|intval};
      color: {$dc_featureds_appearance.intro_description.color|escape:'htmlall':'UTF-8'};
      text-align: {if $dc_featureds_appearance.intro_description.center}center{else}left{/if};
      text-transform: {if $dc_featureds_appearance.intro_description.uppercase}uppercase{else}none{/if};
    }
    .dc-category-featureds .dc-featured-box {
      background: {$dc_featureds_appearance.box_background|escape:'htmlall':'UTF-8'};
      border-style: solid;
      border-color: {$dc_featureds_appearance.box_border_color|escape:'htmlall':'UTF-8'};
      border-width: {$dc_featureds_appearance.box_border_width|intval}px;
      border-radius: {$dc_featureds_appearance.box_border_radius|intval}px;
      padding: 1.5rem 1.75rem;
      min-width: 0;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .dc-category-featureds .dc-featured-box-head {
      gap: 0.875rem;
      margin-bottom: 1rem;
    }
    .dc-category-featureds .dc-featured-box:hover .dc-featured-title {
      font-size: {$dc_featureds_appearance.box_title_hover.font_size|intval}px;
      font-weight: {$dc_featureds_appearance.box_title_hover.font_weight|intval};
      color: {$dc_featureds_appearance.box_title_hover.color|escape:'htmlall':'UTF-8'};
      text-align: {if $dc_featureds_appearance.box_title_hover.center}center{else}left{/if};
      text-transform: {if $dc_featureds_appearance.box_title_hover.uppercase}uppercase{else}none{/if};
    }
    .dc-category-featureds .dc-featured-title {
      font-size: {$dc_featureds_appearance.box_title.font_size|intval}px;
      font-weight: {$dc_featureds_appearance.box_title.font_weight|intval};
      color: {$dc_featureds_appearance.box_title.color|escape:'htmlall':'UTF-8'};
      text-align: {if $dc_featureds_appearance.box_title.center}center{else}left{/if};
      text-transform: {if $dc_featureds_appearance.box_title.uppercase}uppercase{else}none{/if};
      margin: 0;
      min-width: 0;
      line-height: 1.25;
    }
    .dc-category-featureds .dc-featured-content {
      font-size: {$dc_featureds_appearance.box_content.font_size|intval}px;
      font-weight: {$dc_featureds_appearance.box_content.font_weight|intval};
      color: {$dc_featureds_appearance.box_content.color|escape:'htmlall':'UTF-8'};
      text-align: {if $dc_featureds_appearance.box_content.center}center{else}left{/if};
      text-transform: {if $dc_featureds_appearance.box_content.uppercase}uppercase{else}none{/if};
    }
    .dc-category-featureds .dc-featured-badge {
      width: 2.5rem;
      height: 2.5rem;
      min-width: 2.5rem;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.8125rem;
      letter-spacing: 0.02em;
      line-height: 1;
      background: {$dc_featureds_appearance.badge_background|escape:'htmlall':'UTF-8'};
      color: {$dc_featureds_appearance.badge_color|escape:'htmlall':'UTF-8'};
    }
    .dc-category-featureds .dc-featured-box-inner {
      flex: 1 1 auto;
      min-height: 100%;
    }
  </style>
</section>
